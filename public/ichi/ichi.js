/* 一番賞（12/26 17:49 主委）。打開才下載。
   上半：撕紙（自己的小 WebGL 畫布，關掉就還給手機）；下半：籤紙牆、購買、主委設定。
   伺服器規則在 src/worker.js 的 ichi()。玩家看得到的字不用表情符號。 */
window.MZ_ICHI_MAKE=G=>{
"use strict";
const GR=["A","B","C","D","E","F"], N=100, num=n=>Math.round(n).toLocaleString("en-US"), esc=G.esc;
const INK={A:"#c01526",B:"#c9701a",C:"#16755b",D:"#2a5a9c",E:"#74479a",F:"#5f554b"};
const GLOW={A:[1,.80,.34],B:[1,.66,.30],C:[.42,1,.78],D:[0,0,0],E:[0,0,0],F:[0,0,0]};
const MIN='"MzMincho","Noto Serif TC","Songti TC",serif', KAI='"LXGW WenKai TC","Noto Serif TC","Songti TC",serif';
const HERE=new URL("ichi/",document.baseURI).href;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const css=document.createElement("style"); css.textContent=`
@font-face{font-family:MzMincho;src:url(${HERE}mincho.woff2) format("woff2");font-weight:800;font-display:block}
.ich{position:fixed;inset:0;z-index:9000;background:radial-gradient(120% 60% at 50% 0,#5a1711,#2a0a08 62%,#1a0605);color:#f7ecd6;font-family:var(--f-ui);display:flex;flex-direction:column;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.ich button{font:inherit;color:inherit;cursor:pointer}
.ich-top{display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 10px;flex:none}
.ich-top h2{font:800 27px/1 ${MIN};margin:0;color:#f3cf86;letter-spacing:.06em}
.ich-top small{font-size:13px;color:#d9bf98;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ich-x{width:44px;height:44px;border-radius:50%;border:1px solid rgba(243,207,134,.4);background:rgba(0,0,0,.28);font-size:18px!important;flex:none;padding:0}
.ich-main{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 14px 18px}
.ich-in{max-width:1040px;margin:0 auto;display:grid;gap:18px}
.ich-big{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ich-pz{--c:#888;background:#fbf3e2;color:#33211a;border-radius:6px;padding:10px 8px 9px;text-align:center;position:relative;border-top:5px solid var(--c);min-width:0}
.ich-pz b{display:block;font:800 40px/1 ${MIN};color:var(--c)}.ich-pz b i{font-style:normal;font-size:.42em;margin-left:.1em}
.ich-pz span{display:block;font-size:12.5px;line-height:1.35;margin:6px 0 7px;color:#6b5547;overflow-wrap:anywhere}
.ich-pip{display:flex;justify-content:center;gap:5px}.ich-pip i{width:20px;height:11px;border-radius:2px;background:var(--c)}.ich-pip i.no{background:none;box-shadow:inset 0 0 0 1.5px #cbb9a2}
.ich-pz.out b{opacity:.35}
.ich-small{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}
.ich-small .ich-pz{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:0 8px;padding:7px 9px;border-top-width:3px;text-align:left}
.ich-small b{font-size:24px;grid-row:1/3}.ich-small span{margin:0;font-size:12px}.ich-small em{font-style:normal;font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums}
.ich-h{display:flex;align-items:baseline;justify-content:space-between;margin:0 0 8px;font-size:14px;color:#e7cfa8}.ich-h b{font-size:22px;color:#fff3da;font-variant-numeric:tabular-nums;margin:0 2px}
.ich-h button{background:none;border:0;border-bottom:1px solid #f3cf86;color:#f3cf86;padding:8px 0 2px;font-size:14px}
.ich-grid{display:grid;grid-template-columns:repeat(10,1fr);gap:5px}
.ich-t{aspect-ratio:.78;border:0;border-radius:3px;padding:0;background:linear-gradient(100deg,#d23a2c 0 80%,#b32a1f 80%);box-shadow:0 1.5px 0 #6d130d;font-weight:700!important;font-size:clamp(11px,3.1vw,15px)!important;color:#ffe9c4!important;font-variant-numeric:tabular-nums;position:relative;transition:transform .14s}
.ich-t.on{background:#ffe08a;color:#7a1710!important;transform:translateY(-4px);box-shadow:0 5px 9px rgba(0,0,0,.45),0 0 0 2px #fff6d8}
.ich-t.gone{background:rgba(0,0,0,.26);box-shadow:none;color:rgba(247,236,214,.32)!important;cursor:default;font-weight:500!important}
.ich-t.open{background:#efe2c8;box-shadow:none;cursor:default;font:800 clamp(15px,4.4vw,21px)/1 ${MIN}!important;color:var(--c)!important;clip-path:polygon(0 0,100% 0,100% 90%,88% 95%,76% 89%,62% 96%,49% 90%,35% 97%,22% 91%,10% 96%,0 90%)}
.ich-win{font-size:13.5px;line-height:1.9;color:#e7cfa8;margin:0}.ich-win b{font:800 16px/1 ${MIN};color:#f3cf86;margin-right:6px}
.ich-rule{font-size:12.5px;line-height:1.7;color:#cbb08a;margin:0}
.ich-back{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#f3cf86;color:#4a120c;border-radius:6px;padding:9px 12px;font-size:15px;font-weight:700}
.ich-foot{flex:none;background:#1a0605;border-top:1px solid rgba(243,207,134,.28);padding:10px 14px calc(env(safe-area-inset-bottom,0px) + 12px)}
.ich-foot>div{max-width:640px;margin:0 auto}
.ich-pay{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:9px!important}
.ich-pay button{border:1.5px solid rgba(243,207,134,.28);background:none;border-radius:6px;padding:7px 10px;text-align:left;min-height:50px;line-height:1.3}
.ich-pay button[aria-pressed=true]{border-color:#f3cf86;background:rgba(243,207,134,.13)}
.ich-pay strong{display:block;font-size:15px;white-space:nowrap}.ich-pay strong img{width:20px;height:20px;vertical-align:-4px;margin-right:3px}.ich-pay small{font-size:12px;color:#cbb08a}
.ich-go{width:100%;min-height:52px;border:0;border-radius:6px;background:#d8382a;color:#fff6e2!important;font-size:18px!important;font-weight:700!important;box-shadow:0 3px 0 #7d150e}
.ich-go:active{transform:translateY(2px);box-shadow:0 1px 0 #7d150e}.ich-go:disabled{background:#4b2a24;color:#b89f86!important;box-shadow:none}
.ich button:focus-visible{outline:3px solid #fff2c4;outline-offset:2px}
@media(min-width:900px){.ich-in{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:22px 32px;align-items:start}.ich-r{grid-column:2;grid-row:1/4}.ich-back{grid-column:1/-1}.ich-back~.ich-r{grid-row:2/5}}
.ich-tear{position:absolute;inset:0;background:radial-gradient(75% 45% at 50% 46%,#6b2a1c,#34110c 58%,#170605);touch-action:none;overflow:hidden}
.ich-tear canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.ich-ttop{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 12px);text-align:center;font-size:15px;color:#e7cfa8;pointer-events:none}
.ich-tip{position:absolute;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 118px);text-align:center;font:700 20px/1.5 ${KAI};color:#ffe9c4;pointer-events:none;transition:opacity .25s}
.ich-tb{position:absolute;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 22px);display:flex;gap:10px;justify-content:center}
.ich-tb button{min-height:50px;padding:0 20px;border-radius:6px;font-size:16px;font-weight:700}
.ich-tb .s{background:rgba(0,0,0,.3);border:1.5px solid rgba(243,207,134,.45)}
.ich-tb .ich-go{width:auto;min-width:150px}
.ich-res{position:absolute;left:16px;right:16px;top:13%;text-align:center;pointer-events:none;animation:ichUp .45s cubic-bezier(.2,1.3,.4,1) both}
.ich-res b{display:block;font:800 clamp(46px,14vw,84px)/1.05 ${MIN};color:#ffe2a0}.ich-res span{font-size:17px;color:#f7ecd6}
@keyframes ichUp{from{opacity:0;transform:translateY(22px) scale(.86)}}
.ich-sum{position:absolute;inset:0;overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 60px) 20px 110px;display:flex;flex-direction:column;align-items:center;gap:20px}
.ich-sum h3{font:800 32px/1.2 ${MIN};color:#f3cf86;margin:0}.ich-sum ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:460px}
.ich-sum li{width:78px;background:#fbf3e2;color:var(--c);border-radius:4px;text-align:center;padding:12px 0 8px;font:800 40px/1 ${MIN}}.ich-sum li small{display:block;font:500 12px/1 var(--f-ui);color:#7c6655;margin-top:8px}
@media(prefers-reduced-motion:reduce){.ich-res{animation:none}.ich-t{transition:none}}
.icha label{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:14px}.icha label span{flex:0 0 7.5em}.icha input{flex:1;min-width:0}`;
document.head.appendChild(css);

/* ================= 聲音：紙纖維一段一段斷掉 ================= */
let NB=null;
function rip(vol,len,f){ const a=G.ensureAudio(), v=G.sVol()*vol; if(!a||v<=.004) return;
  if(!NB){ NB=a.createBuffer(1,a.sampleRate,a.sampleRate); const d=NB.getChannelData(0); let h=0; for(let i=0;i<d.length;i++){ if(Math.random()<.035) h=.35+Math.random()*.65; else h*=.985; d[i]=(Math.random()*2-1)*(h*.85+.12); } }
  const s=a.createBufferSource(), q=a.createBiquadFilter(), hp=a.createBiquadFilter(), g=a.createGain(), t=a.currentTime; s.buffer=NB; s.playbackRate.value=.85+Math.random()*.35;
  q.type="peaking"; q.frequency.value=f; q.Q.value=.8; q.gain.value=9; hp.type="highpass"; hp.frequency.value=700;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.004); g.gain.exponentialRampToValueAtTime(.0008,t+len); s.connect(hp).connect(q).connect(g).connect(G.sfxBus(a)); s.start(t,Math.random()*.6,len+.03); s.onended=()=>{ try{ g.disconnect(); }catch(e){} }; }
const buzz=n=>{ try{ navigator.vibrate&&navigator.vibrate(n); }catch(e){} };

/* ================= 籤紙的圖：全部用畫的 ================= */
const W=2, H=1.08, CW=1024, CH=553;
const cvs=()=>{ const c=document.createElement("canvas"); c.width=CW; c.height=CH; return c; };
function waves(x,x0,y0,x1,y1,r,col,lw){ x.save(); x.beginPath(); x.rect(x0,y0,x1-x0,y1-y0); x.clip(); x.strokeStyle=col; x.lineWidth=lw;
  for(let j=0,y=y0;y<y1+r;y+=r*.5,j++) for(let q=x0-r+(j%2)*r;q<x1+r*2;q+=r*2){ x.save(); x.beginPath(); x.arc(q,y+r,r,Math.PI,0); x.closePath(); x.clip(); for(const k of [.97,.68,.38]){ x.beginPath(); x.arc(q,y+r,r*k,Math.PI,0); x.stroke(); } x.restore(); }
  x.restore(); }
function front(c,m,no,s){ const x=c.getContext("2d"), k=m.getContext("2d");
  let g=x.createLinearGradient(0,0,CW,CH); g.addColorStop(0,"#cf3527"); g.addColorStop(1,"#a81d17"); x.fillStyle=g; x.fillRect(0,0,CW,CH); k.fillStyle="#000"; k.fillRect(0,0,CW,CH);
  waves(x,0,330,CW,CH,46,"rgba(255,205,140,.20)",2.4);
  /* 燙金：k 畫布的紅色 = 哪裡是金箔 */
  const both=f=>{ x.fillStyle=x.strokeStyle="#e9bf6a"; k.fillStyle=k.strokeStyle="#f00"; f(x); f(k); };
  both(p=>{ p.beginPath(); p.arc(690,268,196,0,7); p.fill(); });
  x.save(); x.beginPath(); x.arc(690,268,196,0,7); x.clip(); waves(x,480,300,900,480,40,"rgba(150,70,20,.30)",2.2); x.restore();
  both(p=>{ p.lineWidth=5; p.strokeRect(34,52,CW-68,CH-104); p.lineWidth=1.8; p.strokeRect(44,62,CW-88,CH-124); });
  x.textAlign="center"; x.textBaseline="alphabetic"; x.font=`800 196px ${MIN}`; x.lineJoin="round"; x.lineWidth=20; x.strokeStyle="#a81d17"; x.strokeText("一番賞",588,352); x.fillStyle="#fff6e2"; x.fillText("一番賞",588,352);
  k.font=x.font; k.textAlign="center"; k.lineJoin="round"; k.lineWidth=20; k.strokeStyle=k.fillStyle="#000"; k.strokeText("一番賞",588,352); k.fillText("一番賞",588,352);
  x.font=`800 40px ${MIN}`; x.fillStyle="#ffe6b4"; x.textAlign="left"; x.fillText("雲端天后宮",300,132);
  x.textAlign="right"; x.fillText("第"+s+"季",944,132); x.font=`800 50px ${MIN}`; x.textAlign="left"; x.fillText("No."+String(no).padStart(3,"0"),300,456);
  /* 左邊撕口 */
  x.fillStyle="#fff1d2"; x.fillRect(62,80,150,CH-160); x.fillStyle="#b3221a"; x.font=`800 76px ${MIN}`; x.textAlign="center"; x.fillText("撕",137,250); x.fillText("開",137,338);
  x.lineWidth=9; x.strokeStyle="#b3221a"; x.lineCap="round"; for(let i=0;i<3;i++){ x.beginPath(); x.moveTo(96+i*32,382); x.lineTo(114+i*32,400); x.lineTo(96+i*32,418); x.stroke(); }
  x.lineCap="butt"; x.fillStyle="rgba(70,8,4,.5)"; for(let q=4;q<CW;q+=15){ x.fillRect(q,24,8,3.4); x.fillRect(q,CH-27,8,3.4); } }
function inside(c,m,g,no,s,pz){ const x=c.getContext("2d"), k=m.getContext("2d"), hi="ABC".includes(g), cx=640, cy=290;
  x.fillStyle="#f7ecd8"; x.fillRect(0,0,CW,CH);
  x.save(); x.translate(cx,cy); for(let i=0;i<48;i++){ x.rotate(Math.PI/24); x.fillStyle=INK[g]; x.globalAlpha=hi?.12:.05; x.beginPath(); x.moveTo(0,0); x.lineTo(1100,-34); x.lineTo(1100,34); x.fill(); } x.restore();
  x.strokeStyle=INK[g]; x.lineWidth=3; x.globalAlpha=.65; x.strokeRect(34,52,CW-68,CH-104); x.globalAlpha=1;
  k.globalCompositeOperation="lighter"; k.fillStyle=k.strokeStyle="#0f0";
  if(hi){ x.fillStyle="#e9bf6a"; for(const p of [x,k]){ p.beginPath(); p.arc(cx,cy,204,0,7); p.arc(cx,cy,184,0,7,true); p.fill(); } if(g==="A"){ k.save(); k.translate(cx,cy); for(let i=0;i<48;i++){ k.rotate(Math.PI/24); k.beginPath(); k.moveTo(0,0); k.lineTo(1100,-34); k.lineTo(1100,34); k.lineTo(0,0); k.fillStyle="#006000"; k.fill(); } k.restore(); } }
  k.globalCompositeOperation="source-over";
  x.fillStyle="#f7ecd8"; if(hi){ x.beginPath(); x.arc(cx,cy,184,0,7); x.fill(); k.fillStyle="#f00"; k.save(); k.globalCompositeOperation="multiply"; k.beginPath(); k.arc(cx,cy,184,0,7); k.fill(); k.restore(); }
  x.fillStyle=INK[g]; x.textAlign="center"; x.font=`800 320px ${MIN}`; x.fillText(g,cx-34,cy+112); x.font=`800 92px ${MIN}`; x.fillText("賞",cx+(g==="A"||g==="D"?116:104),cy+112);
  x.textAlign="left"; x.fillStyle="#6b5547"; x.font=`800 38px ${MIN}`; x.fillText("第"+s+"季",74,130); x.fillText("No."+String(no).padStart(3,"0"),74,180);
  if(pz){ x.font=`700 36px ${KAI}`; x.fillStyle="#33211a"; x.fillText(pz,74,456,330); } }

/* ================= 撕紙 ================= */
const COM=`precision highp float;
float h1(float n){return fract(sin(n*91.7)*4375.85);} float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float jag(float x,float k){return .044+(.5*n1(x*22.+k)+.3*n1(x*63.+k)+.2*n1(x*170.+k)-.5)*.034;}
`;
const VS=COM+`attribute vec2 aP; uniform mat4 uM,uV; uniform float uF,uR,uB,uK,uFl,uT,uTop; uniform vec2 uD; varying vec2 vU; varying vec3 vN,vP; varying float vL;
void main(){ vU=aP; vec2 p=(aP-.5)*vec2(2.,1.08); vec3 q=vec3(p,uTop*.006),n=vec3(0,0,1); float l=uF-(dot(p,uD)+1.); vL=l;
 if(uTop>.5&&l>0.){ float L1=uR*uB,a=min(l,L1)/uR,x=-uR*sin(a),z=uR*(1.-cos(a)); float e=max(0.,l-L1);
  if(e>0.){ float k=uK+uFl*sin(uT*17.+l*5.)*.5; k=abs(k)<.02?.02:k; float b=a+e*k; x+=-(sin(b)-sin(a))/k; z+=(cos(a)-cos(b))/k; a=b; }
  q.xy+=uD*(x+l); q.z+=z; n=vec3(uD*sin(a),cos(a)); }
 vec4 w=uM*vec4(q,1.); vP=w.xyz; vN=mat3(uM)*n; gl_Position=uV*w; }`;
const FS=COM+`uniform sampler2D uA,uI,uK2; uniform float uF,uTop,uT,uGo; uniform vec3 uG,uC; varying vec2 vU; varying vec3 vN,vP; varying float vL;
vec3 foil(vec3 N,vec3 V,vec3 L){ vec3 R=normalize(N+.10*vec3(n2(vU*vec2(240.,130.))-.5,n2(vU*vec2(200.,140.)+9.)-.5,0.)); float s=pow(max(0.,dot(R,normalize(L+V))),22.); float w=.5+.5*sin(dot(R,vec3(9.,5.,0.))+vU.x*5.+vU.y*3.+V.x*7.); return vec3(.83,.60,.26)*(.72+.38*w)+vec3(1.,.90,.62)*s*.75; }
void main(){ float y=vU.y*1.08,lo=jag(vU.x,0.),hi=1.08-jag(vU.x,40.); float d=min(y-lo,hi-y); vec3 V=normalize(uC-vP),L=normalize(vec3(-.45,.75,.9)); vec3 N=normalize(vN); vec2 uv=vec2(vU.x,vU.y);
 float fib=n2(vU*vec2(300.,120.))*.6+n2(vU*vec2(900.,420.))*.4; vec3 m=texture2D(uK2,uv).rgb;
 if(uTop>.5){ float al=smoothstep(-.003,.002,d); if(al<.02)discard;
  float pe=smoothstep(0.,.5,vL); N=normalize(N+(vec3(n2(vU*vec2(9.,6.)+3.),n2(vU*vec2(7.,8.)+20.),.5)-.5)*(.05+.26*pe)*step(0.,vL));
  float face=dot(N,V); vec3 c; float df;
  if(dot(normalize(vN),V)>0.){ df=.60+.50*max(0.,dot(N,L)); c=texture2D(uA,uv).rgb*df; if(m.r>.02)c=mix(c,foil(N,V,L)*(.55+.5*df),m.r*step(m.g,.9)); c+=pow(max(0.,dot(N,normalize(L+V))),46.)*.17; }
  else { N=-N; df=.66+.42*max(0.,dot(N,L)); vec3 thru=texture2D(uA,uv).rgb; c=(vec3(.955,.925,.865)*(.955+.07*fib)-(1.-thru)*vec3(.03,.075,.075))*df; }
  if(vL<0.)c*=1.-.46*exp(vL/.16)*min(1.,uF*2.5); 
  float ed=1.-smoothstep(.006,.022,d+.012*(fib-.5)); c=mix(c,vec3(.985,.965,.92)*(.72+.35*df),ed*step(0.,vL));
  gl_FragColor=vec4(c*al,al); return; }
 float df=.58+.50*max(0.,dot(N,L)); vec3 c; float rim=1.-smoothstep(-.002,.002,d);
 vec3 ins=texture2D(uI,uv).rgb*(.965+.05*fib); if(m.g>.02)ins=mix(ins,mix(ins*vec3(1.1,1.,.8),foil(N,V,L)*.84,.8),m.g);
 vec3 fr=texture2D(uA,uv).rgb;
 float ed=(1.-smoothstep(.004,.020,abs(d+.004)+.012*(fib-.5)))*step(0.,vL); 
 c=mix(ins,fr,rim); c=mix(c,vec3(.99,.97,.93),ed*(rim>.5?.95:.5)); c*=df;
 if(vL>0.&&uGo>0.){ float in1=1.-rim; c*=1.-(.52*exp(-vL/.11)+.24*exp(-vL/.55))*uGo*(.5+.5*in1); c+=uG*exp(-vL/.28)*.55*uGo*in1*smoothstep(.35,.8,uF/2.); }
 float al=smoothstep(0.,.004,min(min(vU.x*2.,(1.-vU.x)*2.),min(y,1.08-y))); gl_FragColor=vec4(c*al,al); }`;
const SV=`attribute vec2 aP; uniform mat4 uM,uV; varying vec2 vQ; void main(){ vQ=(aP-.5)*vec2(3.2,2.3); gl_Position=uV*uM*vec4(vQ+vec2(.05,-.09),-.10,1.); }`;
const SF=`precision highp float; varying vec2 vQ; void main(){ vec2 e=max(abs(vQ)-vec2(.92,.46),0.); float a=.62*exp(-dot(e,e)*26.); gl_FragColor=vec4(0.,0.,0.,a*smoothstep(1.6,1.2,abs(vQ.x))*smoothstep(1.15,.9,abs(vQ.y))); }`;
const PV=`attribute vec4 aQ; uniform mat4 uM,uV; uniform float uS; varying float vA; void main(){ vA=aQ.w; vec4 w=uV*uM*vec4(aQ.xyz,1.); gl_Position=w; gl_PointSize=uS*(.5+fract(aQ.w*7.3))/w.w; }`;
const PF=`precision mediump float; varying float vA; void main(){ vec2 p=gl_PointCoord-.5; float a=smoothstep(.5,.2,length(p*vec2(1.,1.9)))*min(1.,vA*2.); gl_FragColor=vec4(vec3(.99,.97,.92)*a,a); }`;

function Tear(host){ const cv=document.createElement("canvas"); host.prepend(cv);
  const gl=cv.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:"high-performance"}); if(!gl){ cv.remove(); return null; }
  const prog=(v,f)=>{ const p=gl.createProgram(); for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost()) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p,o); } gl.bindAttribLocation(p,0,v===PV?"aQ":"aP"); gl.linkProgram(p); const U={}; return {p,u:n=>n in U?U[n]:(U[n]=gl.getUniformLocation(p,n))}; };
  let A,S,P; try{ A=prog(VS,FS); S=prog(SV,SF); P=prog(PV,PF); }catch(e){ console.warn("ichi",e); cv.remove(); return null; }
  const NX=110, NY=22, v=[], ix=[]; for(let i=0;i<=NX;i++) for(let j=0;j<=NY;j++) v.push(i/NX,j/NY);
  for(let i=NX-1;i>=0;i--) for(let j=0;j<NY;j++){ const a=i*(NY+1)+j, b=a+NY+1; ix.push(a,b,a+1,a+1,b,b+1); } /* 由右往左畫：還貼著的先畫，翻起來的蓋在上面 */
  const buf=(t,d,h)=>{ const b=gl.createBuffer(); gl.bindBuffer(t,b); gl.bufferData(t,d,h); return b; };
  const vb=buf(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW), ib=buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW), PN=140, pd=new Float32Array(PN*4), pb=buf(gl.ARRAY_BUFFER,pd,gl.DYNAMIC_DRAW), ps=Array.from({length:PN},()=>({l:0}));
  const tx=[0,1,2].map(()=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); for(const [k,q] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D,k,q); return t; });
  const cA=cvs(), cI=cvs(), cK=cvs(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  const up=(i,c)=>{ gl.bindTexture(gl.TEXTURE_2D,tx[i]); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,c); };
  gl.clearColor(0,0,0,0); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.enableVertexAttribArray(0);
  const CAM=5.4; let vw=1, vh=1, half=1.2, dead=false, raf=0, last=0;
  function fit(){ const r=host.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); vw=Math.max(1,r.width); vh=Math.max(1,r.height); cv.width=Math.round(vw*d); cv.height=Math.round(vh*d); half=Math.max(1.13,1.62*vw/vh); if(vw>vh) half=1.45*vw/vh; }
  const X={ st:"idle" };
  /* F：撕到哪裡（0～2）；want：手指拉到哪裡。紙會先繃住，拉過頭才一下子斷開一段，所以手感是一頓一頓的 */
  function set(tk){ front(cA,cK,tk.no,tk.s); inside(cI,cK,tk.g,tk.no,tk.s,tk.pz); up(0,cA); up(1,cI); up(2,cK);
    Object.assign(X,{tk,st:"wait",F:0,want:.05,slip:false,thr:.05,hold:false,B:1.2,bv:0,ang:0,awant:0,t:0,rx:0,ry:0,fl:0,off:[0,0,0],vel:[0,0,0],spin:0,sv:0,drop:1,pop:0,auto:false,vf:0,ended:false}); ps.forEach(p=>p.l=0); }
  function spray(n,x,pw){ for(const p of ps){ if(n<=0) return; if(p.l>0) continue; n--; const top=Math.random()<.5, y=(top?1:-1)*(H/2-.045)+(Math.random()-.5)*.02; const q=Math.random()<.75?y:(Math.random()-.5)*H*.8; Object.assign(p,{l:.5+Math.random()*.5,x:x-1+(Math.random()-.5)*.03,y:q,z:.02,vx:(.1+Math.random()*.9)*pw,vy:(Math.random()-.35)*.9*pw,vz:(.3+Math.random()*1.2)*pw}); } }
  function off(){ X.st="fly"; X.hold=false; X.vel=[-.5+Math.min(.5,X.vf*.08),2.5,.25]; X.sv=1.1; rip(.55,.32,2600); rip(.3,.5,4200); buzz([18,20,30]); spray(46,X.F,1.5); X.t0=X.t; }
  function step(dt){ if(X.st==="idle") return; X.t+=dt; const S0=X.F;
    X.drop=Math.max(0,X.drop-dt*3.2);
    if(X.st==="wait"||X.st==="peel"){
      if(X.auto) X.want=Math.min(W+.2,X.want+dt*(1.5+.9*Math.sin(X.t*7)));
      const ten=X.want-X.F;
      if(!X.slip&&ten>X.thr){ X.slip=true; X.a0=X.F; X.st="peel"; }
      if(X.slip){ X.F+=Math.min(Math.max(0,ten-.004),dt*(1.1+ten*15)); if(X.want-X.F<.014){ X.slip=false; X.thr=.025+Math.random()*.065; } }
      const mv=X.F-S0; X.vf+=(mv/dt-X.vf)*Math.min(1,dt*12); X.acc=(X.acc||0)+mv;
      if(X.acc>.034){ const p=clamp(X.vf/5,0,1); rip(.10+.26*p,.05+.07*Math.random(),1900+Math.random()*2600); spray(2+Math.round(p*6),X.F,.6+p); if(X.acc>.05) buzz(6); X.acc=0; }
      /* 翻起來的角度：拉緊就立起來，放手就軟下去再晃兩下 */
      const goal=X.hold||X.auto?1.25+clamp(ten,0,.3)*1.6:X.F<.1?.75+.18*Math.sin(X.t*3.2):1.05; X.bv+=((goal-X.B)*90-X.bv*(X.hold?15:7))*dt; X.B=clamp(X.B+X.bv*dt,.25,2.7);
      X.ang+=(X.awant-X.ang)*Math.min(1,dt*7); const tr=Math.max(0,ten)*(X.hold||X.auto?1:0);
      X.ry+=((-tr*1.3-(X.F-1)*.05)-X.ry)*Math.min(1,dt*14); X.rx+=((X.hold?.05:0)+tr*.35-X.rx)*Math.min(1,dt*9); X.fl+=(clamp(Math.abs(X.vf)*.10,0,.5)-X.fl)*Math.min(1,dt*6);
      if(X.F>W*.915) off();
    } else if(X.st==="fly"||X.st==="done"){
      if(X.st==="fly"||X.t-X.t0<1.6){ X.F=Math.min(W+.25,X.F+dt*3.2); X.B+=(.9-X.B)*Math.min(1,dt*5); X.fl=.9; for(let i=0;i<3;i++) X.off[i]+=X.vel[i]*dt; X.vel[1]-=.6*dt; X.spin+=X.sv*dt; X.sv*=1-dt*.4; }
      X.rx+=(-X.rx)*dt*7; X.ry+=((.14*Math.sin(X.t*1.3))-X.ry)*Math.min(1,dt*4); const u=X.t-X.t0; X.pop=u>.18?Math.exp(-(u-.18)*5)*Math.sin(Math.min(1,(u-.18)*9)*Math.PI*.5):0;
      if(!X.ended&&u>.42){ X.ended=true; X.st="done"; X.onDone&&X.onDone(X.tk); } }
    for(const p of ps) if(p.l>0){ p.l-=dt*.85; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; p.vy-=1.5*dt; p.vx*=1-dt*1.8; p.vz*=1-dt*2.2; } }
  /* 欄優先的 4x4 */
  const mul=(a,b)=>{ const o=new Float32Array(16); for(let c=0;c<4;c++) for(let r=0;r<4;r++){ let s=0; for(let k=0;k<4;k++) s+=a[k*4+r]*b[c*4+k]; o[c*4+r]=s; } return o; };
  const T=(x,y,z,s=1)=>[s,0,0,0, 0,s,0,0, 0,0,s,0, x,y,z,1], RX=a=>{ const c=Math.cos(a),s=Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; }, RY=a=>{ const c=Math.cos(a),s=Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; }, RZ=a=>{ const c=Math.cos(a),s=Math.sin(a); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; };
  function draw(){ if(X.st==="idle") return; gl.viewport(0,0,cv.width,cv.height); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const nr=.2, fr=20, hw=half/CAM*nr, hh=hw*vh/vw, Pm=[nr/hw,0,0,0, 0,nr/hh,0,0, 0,0,-(fr+nr)/(fr-nr),-1, 0,0,-2*fr*nr/(fr-nr),0], V=mul(Pm,T(0,.02,-CAM));
    const M=mul(T(0,X.drop*X.drop*1.9,X.drop*.5,1+X.pop*.09),mul(RX(-.30+X.rx+.012*Math.sin(X.t*1.1)),mul(RY(X.ry+.02*Math.sin(X.t*.8)),RZ(-.02-X.drop*.22))));
    const go=clamp((2.3-X.F)/.3,0,1)*clamp(X.F*8,0,1);
    const attr=(b,n)=>{ gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.vertexAttribPointer(0,n,gl.FLOAT,false,0,0); };
    gl.depthMask(false); gl.useProgram(S.p); attr(vb,2); gl.uniformMatrix4fv(S.u("uM"),false,M); gl.uniformMatrix4fv(S.u("uV"),false,V); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0); gl.depthMask(true);
    gl.useProgram(A.p); tx.forEach((t,i)=>{ gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,t); }); gl.uniform1i(A.u("uA"),0); gl.uniform1i(A.u("uI"),1); gl.uniform1i(A.u("uK2"),2);
    const f=(n,q)=>gl.uniform1f(A.u(n),q); f("uF",X.F); f("uT",X.t); f("uR",.12+.06*clamp(X.F,0,1)); f("uB",X.B); f("uK",.62-.12*clamp(X.F-1,0,1)); f("uFl",X.fl); f("uGo",go); gl.uniform2f(A.u("uD"),Math.cos(X.ang),Math.sin(X.ang)); gl.uniform3fv(A.u("uG"),GLOW[X.tk.g]); gl.uniform3f(A.u("uC"),0,0,CAM); gl.uniformMatrix4fv(A.u("uV"),false,V);
    f("uTop",0); gl.uniformMatrix4fv(A.u("uM"),false,M); gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
    if(X.st!=="done"||X.t-X.t0<1.6){ f("uTop",1); gl.uniformMatrix4fv(A.u("uM"),false,mul(T(X.off[0],X.off[1],X.off[2]),mul(M,RZ(X.spin)))); gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0); }
    let n=0; for(const p of ps) if(p.l>0){ pd[n*4]=p.x; pd[n*4+1]=p.y; pd[n*4+2]=p.z; pd[n*4+3]=p.l; n++; }
    if(n){ gl.depthMask(false); gl.useProgram(P.p); gl.bindBuffer(gl.ARRAY_BUFFER,pb); gl.bufferSubData(gl.ARRAY_BUFFER,0,pd); attr(pb,4); gl.uniformMatrix4fv(P.u("uM"),false,M); gl.uniformMatrix4fv(P.u("uV"),false,V); gl.uniform1f(P.u("uS"),cv.width/half*.075); gl.drawArrays(gl.POINTS,0,n); gl.depthMask(true); } }
  function tick(now){ if(dead) return; raf=requestAnimationFrame(tick); let dt=Math.min(.05,(now-last)/1000||.016); last=now; const k=Math.max(1,Math.ceil(dt/.009)); for(let i=0;i<k;i++) step(dt/k); if(!gl.isContextLost()) draw(); }
  const wx=e=>(e.clientX/vw*2-1)*half+1; let id=null, gx=0, gy=0, w0=0;
  const dn=e=>{ if(id!=null||(X.st!=="wait"&&X.st!=="peel")||X.auto) return; id=e.pointerId; gx=wx(e); gy=e.clientY; w0=X.F; X.hold=true; try{ cv.setPointerCapture(id); }catch(_){} G.ensureAudio(); X.onGrab&&X.onGrab(); };
  const mv=e=>{ if(e.pointerId!==id||!X.hold) return; const d=wx(e)-gx; X.want=Math.max(X.F,w0+Math.max(0,d)*1.18); X.awant=clamp(Math.atan2(gy-e.clientY,Math.max(90,e.clientX-(gx-1)/half*vw/2-vw/2))*.55,-.42,.42); };
  const upf=e=>{ if(e.pointerId!==id) return; id=null; X.hold=false; if(X.st==="peel"||X.st==="wait") X.want=X.slip?X.F+.01:Math.max(.05,X.F); };
  cv.addEventListener("pointerdown",dn); cv.addEventListener("pointermove",mv); cv.addEventListener("pointerup",upf); cv.addEventListener("pointercancel",upf); addEventListener("resize",fit);
  cv.addEventListener("webglcontextlost",e=>{ e.preventDefault(); X.lost&&X.lost(); });
  fit(); raf=requestAnimationFrame(tick);
  return { X, set, step, draw, stop(){ cancelAnimationFrame(raf); }, auto(){ X.auto=true; },
    end(){ dead=true; cancelAnimationFrame(raf); removeEventListener("resize",fit); const e=gl.getExtension("WEBGL_lose_context"); if(e) e.loseContext(); for(const c of [cv,cA,cI,cK]) c.width=c.height=0; cv.remove(); } }; }

/* ================= 伺服器 ================= */
let D=null, el=null, main=null, foot=null, sel=[], pay="coin", busy=false, poll=0, tear=null, fonts=null;
const ask=async b=>{ const r=await fetch("/ichi",b?{method:"POST",headers:{...G.mzHead(),...(b.key?{"x-key":b.key}:{})},body:JSON.stringify({...b,key:undefined})}:{headers:G.mzHead(),cache:"no-store"}); const j=await r.json(); if(!r.ok) throw Error("net"); return j; };
const refresh=async()=>{ if(!el||busy||tear) return; try{ const j=await ask(); if(el&&!busy&&!tear&&j.ok){ D=j; paint(); } }catch(e){} };
const rid=()=>{ const a=crypto.getRandomValues(new Uint8Array(12)); return Array.from(a,v=>v.toString(16).padStart(2,"0")).join(""); };
/* 先扣錢、記下這筆，再問伺服器；斷線就留著，下次打開用同一個編號再問，不會扣兩次也不會不見 */
async function settle(P){ let j; try{ j=await ask({op:"buy",s:P.s,nos:P.nos,pay:P.pay,cost:P.cost,rid:P.rid,name:G.me.name||""}); }catch(e){ return null; }
  if(!G.bag.ichiP||G.bag.ichiP.rid!==P.rid) return j; if(!j.got) if(!P.free) G.add(P.pay,P.cost); delete G.bag.ichiP; G.keep(); return j; }
const WHY={taken:"有人先抽走了其中一張，重新選一下",max:"超過這一季每人可以抽的張數了",price:"價錢剛剛改了，請再按一次",shut:"這一季已經結束了"};
async function buy(){ if(busy||!sel.length||!D||!D.px) return; const cost=D.px[pay]*sel.length, have=pay==="pearl"?G.pearls():G.coins();
  if(!G.me.sp&&have<cost){ G.toast(pay==="pearl"?"月光珠子不夠":"平安幣不夠",2200); return; }
  busy=true; paint(); const P=G.bag.ichiP={rid:rid(),s:D.s,nos:sel.slice(),pay,cost,free:G.me.sp?1:0}; G.add(pay,-cost); G.keep();
  const j=await settle(P); busy=false; if(!j){ if(el){ G.toast("連線不穩，這筆先保留，重新打開一番賞會接著處理",3600); paint(); } return; }
  if(j.s) D=j; sel=[]; if(!el) return; if(!j.got){ G.toast(WHY[j.why]||"沒有買到，已經退還",3000); paint(); return; } play(j.got); }

/* ================= 籤紙牆 ================= */
const pn=(g,i)=>((D.pz||{})[g]||[])[i]||"", names=g=>{ const a=pn(g,0), b=pn(g,1); return a&&b&&a!==b?a+"／"+b:a||b||"獎品即將揭曉"; };
function paint(){ if(!el||tear) return; const y=main.scrollTop;
  el.querySelector(".ich-top small").textContent=D&&D.s?"第 "+D.s+" 季"+(D.name?"　"+D.name:""):"";
  if(!D||D.none){ main.innerHTML='<p style="text-align:center;margin-top:30vh;font-size:17px;line-height:1.8">'+(D?"下一季的籤紙還在準備，晚點再來看看。":"正在搬籤紙…")+'</p>'; foot.hidden=true; return; }
  const free=D.t.filter(x=>!x).length, un=D.mine.filter(m=>!m.o), room=D.px.max?D.px.max-D.used:N; sel=sel.filter(n=>!D.t[n-1]);
  if(!D.px[pay]) pay=D.px.coin?"coin":"pearl";
  const card=g=>'<div class="ich-pz'+(D.left[g]?"":" out")+'" style="--c:'+INK[g]+'"><b>'+g+'<i>賞</i></b><span>'+esc(names(g))+'</span>'+("ABC".includes(g)?'<div class="ich-pip" role="img" aria-label="剩 '+D.left[g]+' 個">'+Array.from({length:D.cnt[g]},(_,i)=>'<i class="'+(i<D.left[g]?"":"no")+'"></i>').join("")+'</div>':'<em>剩 '+D.left[g]+' / '+D.cnt[g]+'</em>')+'</div>';
  main.innerHTML='<div class="ich-in">'+(un.length?'<div class="ich-back"><span>你有 '+un.length+' 張還沒撕開</span><button class="ich-go" style="width:auto;min-height:44px;padding:0 18px;font-size:16px!important" data-i="resume">繼續撕</button></div>':"")
    +'<section><div class="ich-big">'+GR.slice(0,3).map(card).join("")+'</div><div class="ich-small">'+GR.slice(3).map(card).join("")+'</div></section>'
    +'<section class="ich-r"><div class="ich-h"><span>還剩 <b>'+free+'</b> / '+N+' 張</span>'+(free&&!D.off?'<button data-i="rand">幫我選一張</button>':"")+'</div><div class="ich-grid">'+D.t.map((x,i)=>{ const n=i+1; return x===0?'<button class="ich-t'+(sel.includes(n)?" on":"")+'" data-n="'+n+'" aria-pressed="'+sel.includes(n)+'">'+n+'</button>':x===1?'<span class="ich-t gone" style="display:grid;place-items:center" aria-label="'+n+' 號已抽走">'+n+'</span>':'<span class="ich-t open" style="--c:'+INK[x]+';display:grid;place-items:center" aria-label="'+n+' 號 '+x+' 賞">'+x+'</span>'; }).join("")+'</div></section>'
    +(D.win.length?'<section><div class="ich-h"><span>得獎名單</span></div><p class="ich-win">'+D.win.sort((a,b)=>a.g<b.g?-1:a.g>b.g?1:0).map(w=>'<b>'+w.g+'賞</b>'+esc(w.n)).join("<br>")+'</p></section>':"")
    +'<p class="ich-rule">全部玩家一起抽同一箱，抽完 '+N+' 張這一季就結束。'+(D.px.max?'每人這一季最多 '+D.px.max+' 張，你抽了 '+D.used+' 張。':"")+'</p></div>';
  main.scrollTop=y; foot.hidden=false; const c=sel.length, end=!free||D.off;
  const pb=(k,t,h)=>D.px[k]?'<button data-i="pay" data-k="'+k+'" aria-pressed="'+(pay===k)+'"><strong>'+t+'</strong><small>你有 '+(G.me.sp?"無限":num(h))+'</small></button>':"";
  foot.innerHTML='<div class="ich-pay"'+(end?" hidden style=display:none":D.px.coin&&D.px.pearl?"":' style="grid-template-columns:1fr"')+'>'+pb("coin","平安幣 "+num(D.px.coin),G.coins())+pb("pearl",'<img src="'+G.pearlPic+'" alt="">月光珠子 '+num(D.px.pearl),G.pearls())+'</div><div><button class="ich-go" data-i="buy" '+(c&&!busy&&!end?"":"disabled")+'>'+(end?(free?"這一季已經結束":"這一季全部抽完了"):busy?"正在取籤…":c?"抽 "+c+" 張　"+(pay==="pearl"?"月光珠子 ":"平安幣 ")+num(D.px[pay]*c):room>0?"先選籤紙":"這一季的張數用完了")+'</button></div>'; }
function click(e){ const b=e.target.closest("button"); if(!b||tear) return; const a=b.dataset.i;
  if(b.dataset.n||a==="rand"){ if(busy||D.off) return; const room=D.px.max?D.px.max-D.used:N, lim=Math.min(10,room); let n=+b.dataset.n; if(!n){ const F=D.t.map((x,i)=>i+1).filter(i=>!D.t[i-1]&&!sel.includes(i)); if(!F.length) return; n=F[Math.floor(Math.random()*F.length)]; }
    if(sel.includes(n)) sel=sel.filter(q=>q!==n); else if(sel.length>=lim){ G.toast(lim<=0?"這一季的張數用完了":room<10?"這一季你還可以抽 "+room+" 張":"一次最多 10 張",2000); return; } else { sel.push(n); G.tone(720,.05,.05,"triangle"); } paint(); }
  else if(a==="pay"){ pay=b.dataset.k; paint(); } else if(a==="buy") buy(); else if(a==="resume") play(D.mine.filter(m=>!m.o)); else if(a==="x") close(); }

/* ================= 一張一張撕 ================= */
async function play(L){ if(tear) return; const box=document.createElement("div"); tear=box; box.className="ich-tear"; el.appendChild(box);
  await fonts; if(tear!==box) return; const seen={}; const Z=Tear(box); let i=-1;
  const ui=document.createElement("div"); ui.className="ich-ui"; box.appendChild(ui); const told=[];
  const open=q=>{ const r=ask({op:"open",s:q.s,nos:[q.no]}).then(j=>{ if(j.ok&&j.t) D=j; }).catch(()=>{ D.mine.forEach(m=>{ if(m.s===q.s&&m.no===q.no) m.o=1; }); }); told.push(r); };
  const prize=t=>{ const own=D&&D.s===t.s; return own?(pn(t.g,0)&&pn(t.g,1)&&pn(t.g,0)!==pn(t.g,1)?pn(t.g,0)+"／"+pn(t.g,1):pn(t.g,0)||pn(t.g,1)):""; };
  const finish=()=>{ if(Z) Z.end(); box.classList.add("end"); ui.innerHTML='<div class="ich-sum"><h3>這次抽到</h3><ul>'+L.map(t=>'<li style="--c:'+INK[t.g]+'">'+t.g+'<small>No.'+String(t.no).padStart(3,"0")+'</small></li>').join("")+'</ul></div><div class="ich-tb"><button class="ich-go" data-q="out">回到籤紙牆</button></div>'; };
  const res=t=>{ if(seen[i]) return; seen[i]=1; open(t); const hi="ABC".indexOf(t.g); if(hi>=0){ [523,659,784,1047,1319].slice(0,5-hi).forEach((f,k)=>G.tone(f,.5,.10,"triangle",k*.09)); } else G.tone(587,.25,.07,"triangle");
    ui.innerHTML='<div class="ich-ttop">'+(L.length>1?(i+1)+" / "+L.length:"")+'</div><div class="ich-res" role="status"><b>'+t.g+'賞</b><span>'+esc(prize(t)||(hi>=0?"恭喜！獎品即將揭曉":"獎品即將揭曉"))+'</span></div><div class="ich-tb">'+(i<L.length-1?'<button class="s" data-q="all">剩下的全部撕開</button><button class="ich-go" data-q="next">撕下一張</button>':L.length>1?'<button class="ich-go" data-q="sum">看這次抽到的</button>':'<button class="ich-go" data-q="out">回到籤紙牆</button>')+'</div>'; };
  const next=()=>{ i++; const t={...L[i]}; t.pz=prize(t); ui.innerHTML='<div class="ich-ttop">'+(L.length>1?(i+1)+" / "+L.length:"")+'</div><div class="ich-tip">按住籤紙，往右邊撕開</div><div class="ich-tb"><button class="s" data-q="auto">幫我撕</button></div>'; if(Z) Z.set(t); };
  if(Z){ Z.X.onDone=res; Z.X.onGrab=()=>{ const q=ui.querySelector(".ich-tip"); if(q) q.style.opacity=0; }; Z.X.lost=()=>{ if(tear===box&&!box.classList.contains("end")) all(); }; }
  const all=()=>{ for(let k=0;k<L.length;k++) if(!seen[k]){ seen[k]=1; open(L[k]); } finish(); };
  box.addEventListener("click",async e=>{ const b=e.target.closest("[data-q]"); if(!b) return; e.stopPropagation(); const q=b.dataset.q;
    if(q==="auto"){ if(Z){ b.remove(); const p=ui.querySelector(".ich-tip"); if(p) p.style.opacity=0; Z.auto(); } else res(L[i]); } else if(q==="next") next(); else if(q==="all") all(); else if(q==="sum") finish();
    else if(q==="out"){ b.disabled=true; await Promise.race([Promise.all(told),new Promise(r=>setTimeout(r,1500))]); if(Z&&!box.classList.contains("end")) Z.end(); box.remove(); tear=null; paint(); refresh(); } });
  box.kill=()=>{ if(Z&&!box.classList.contains("end")) Z.end(); }; api.dbg=Z; next(); }

async function open(){ if(el) return; G.busy(true); el=document.createElement("div"); el.className="ich"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","一番賞"); el.innerHTML='<div class="ich-top"><h2>一番賞</h2><small></small><button class="ich-x" data-i="x" aria-label="離開">✕</button></div><div class="ich-main"></div><div class="ich-foot" hidden></div>';
  document.body.appendChild(el); main=el.querySelector(".ich-main"); foot=el.querySelector(".ich-foot"); el.addEventListener("click",click); for(const t of ["pointerdown","touchstart","wheel","keydown"]) el.addEventListener(t,e=>e.stopPropagation(),{passive:true});
  fonts=fonts||Promise.race([Promise.all([document.fonts.load('800 40px MzMincho',"一番賞A"),document.fonts.load('700 36px "LXGW WenKai TC"',"獎品")]).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
  sel=[]; D=null; paint(); const E0=el;
  try{ if(G.bag.ichiP){ const j=await settle(G.bag.ichiP); if(j) G.toast(j.got?"上次的籤紙拿到了，可以繼續撕":"上次沒有買到，已經退還",3000); } const j=await ask(); if(el!==E0) return; if(!j.ok) throw 0; D=j; paint(); }catch(e){ if(el===E0){ G.toast("連不上伺服器，請再試一次",2400); close(); } return; }
  poll=setInterval(()=>{ if(!document.hidden) refresh(); },10000); }
function close(){ if(!el) return; clearInterval(poll); if(tear){ tear.kill&&tear.kill(); tear=null; } el.remove(); el=null; G.busy(false); }

/* ================= 主委 ================= */
let CD=null, sure=0;
const GERR=j=>j.locked?"密碼錯太多次，今天先鎖住了":j.why==="count"?"六種賞加起來要剛好 100 張":"請先在主委工具輸入密碼";
async function chair(){ let j; try{ j=await ask(); }catch(e){ G.toast("連不上伺服器",2200); return; } CD=j; sure=0; const o=j.none?{name:"",px:{coin:2000,pearl:5,max:10},cnt:{A:2,B:2,C:2,D:14,E:30,F:50},pz:{}}:j;
  const f=(id,t,v,n)=>'<label><span>'+t+'</span><input class="mail-box" id="ich_'+id+'" value="'+esc(v)+'" '+(n?'inputmode="numeric" maxlength="7"':'maxlength="16"')+'></label>';
  G.openSheet("chair","一番賞",'<div class="icha"><button class="secondary" data-act="chairBack">← 主委工具</button><p class="lead">'+(j.none?"還沒開季。玩家現在看不到一番賞。":"第 "+j.s+" 季，還剩 "+j.t.filter(x=>!x).length+" 張。"+(j.off?"目前暫停販售。":""))+'</p>'
   +f("name","這一季的名字",o.name)+f("coin","一張幾平安幣",o.px.coin,1)+f("pearl","一張幾顆月光珠子",o.px.pearl,1)+f("max","每人最多幾張",o.px.max,1)+'<p class="note">價錢填 0 就是不收那一種；每人最多填 0 就是不限。</p>'
   +GR.map(g=>{ const a=(o.pz[g]||[])[0]||"", b=(o.pz[g]||[])[1]||""; return f("p"+g+"0",g+" 賞獎品",a)+("ABC".includes(g)?f("p"+g+"1",g+" 賞第二個",b):""); }).join("")+'<p class="note">獎品沒填會顯示「獎品即將揭曉」。這裡只是名字，還不會自動發到背包。</p>'
   +'<p class="note" style="margin-top:14px">各賞張數（開新一季時才會用到，加起來要 100）</p><div class="row" style="flex-wrap:wrap;gap:6px">'+GR.map(g=>'<label style="margin:0">'+g+'<input class="mail-box" id="ich_c'+g+'" inputmode="numeric" maxlength="3" style="width:56px;flex:none" value="'+o.cnt[g]+'"></label>').join("")+'</div>'
   +'<div class="row" style="flex-wrap:wrap;margin-top:14px">'+(j.none?"":'<button class="primary" data-act="chairIchiSave" data-v="'+(j.off?1:0)+'">儲存</button><button class="secondary" data-act="chairIchiSave" data-v="'+(j.off?0:1)+'">'+(j.off?"恢復販售":"暫停販售")+'</button><button class="secondary" data-act="chairIchiLog">得獎名單</button>')+'<button class="secondary" id="ichNew" data-act="chairIchiNew">開新一季</button></div></div>'); }
const form=()=>{ const v=k=>{ const e=document.getElementById("ich_"+k); return e?e.value.trim():""; }, pz={}, cnt={}; for(const g of GR){ pz[g]=[v("p"+g+"0")]; if("ABC".includes(g)) pz[g].push(v("p"+g+"1")); cnt[g]=+v("c"+g)||0; } return {name:v("name"),px:{coin:+v("coin")||0,pearl:+v("pearl")||0,max:+v("max")||0},pz,cnt,key:G.ck()}; };
const send=async b=>{ try{ const j=await ask(b); if(!j.ok){ G.toast(GERR(j),2800); return null; } return j; }catch(e){ G.toast("連不上伺服器",2200); return null; } };
async function chairSave(v){ if(await send({op:"set",...form(),off:+v})){ G.toast("已儲存",1600); chair(); } }
async function chairNew(){ const left=CD.none?0:CD.t.filter(x=>!x).length; if(left&&!sure){ sure=1; const b=document.getElementById("ichNew"); if(b) b.textContent="還有 "+left+" 張沒抽，再按一次就換季"; return; } if(await send({op:"new",force:sure,...form()})){ G.toast("新的一季開始了",2000); chair(); } }
async function chairLog(){ const j=await send({op:"log",key:G.ck()}); if(!j) return; G.openSheet("chair","一番賞得獎名單",'<button class="secondary" data-act="chairIchi">← 一番賞</button><p class="lead">第 '+j.s+' 季，抽走 '+j.list.length+' 張。</p>'+j.list.map(w=>'<p style="margin:6px 0">'+w.g+' 賞　'+esc(w.n)+(w.id?'（'+esc(w.id)+'）':"")+'　'+w.no+' 號'+(w.o?"":"　還沒撕")+'</p>').join("")); }
const api={open,close,chair,chairSave,chairNew,chairLog,Tear,get data(){ return D; }}; return api; };
