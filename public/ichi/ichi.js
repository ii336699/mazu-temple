/* 一番賞（12/26 17:49 主委）。打開才下載。
   上半：撕紙（自己的小 WebGL 畫布，關掉就還給手機）；下半：籤紙牆、購買、主委設定。
   伺服器規則在 src/worker.js 的 ichi()。玩家看得到的字不用表情符號。 */
window.MZ_ICHI_MAKE=G=>{
"use strict";
const {T,scene,renderer,Avatar,ROOMX,SHOPX,LIFE,ACC,AV_ALL,mini3d}=G.env||{};
const GR=["A","B","C","D","E","F"], N=100, num=n=>Math.round(n).toLocaleString("en-US"), esc=G.esc;
const INK={A:"#c01526",B:"#c9701a",C:"#16755b",D:"#2a5a9c",E:"#74479a",F:"#5f554b",L:"#8f6312"};
const GLOW={A:[1,.80,.34],B:[1,.66,.30],C:[.42,1,.78],D:[0,0,0],E:[0,0,0],F:[0,0,0],L:[1,.86,.46]}, HI="ABCL";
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
.ich-main{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;padding:0 14px 18px}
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
.ich-look{position:absolute;right:6px;top:7px;font-size:11px;color:#8a6a4c;text-decoration:underline}
.ich-back{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#f3cf86;color:#4a120c;border-radius:6px;padding:9px 12px;font-size:15px;font-weight:700}
.ich-foot{flex:none;background:#1a0605;border-top:1px solid rgba(243,207,134,.28);padding:10px 14px calc(env(safe-area-inset-bottom,0px) + 12px)}
.ich-foot>div{max-width:640px;margin:0 auto}
.ich-pay{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:9px!important}
.ich-pay button{border:1.5px solid rgba(243,207,134,.28);background:none;border-radius:6px;padding:7px 10px;text-align:left;min-height:50px;line-height:1.3}
.ich-pay button[aria-pressed=true]{border-color:#f3cf86;background:rgba(243,207,134,.13)}
.ich-pay span{display:block;font-size:13px;color:#e7cfa8;white-space:nowrap}.ich-pay span img{width:16px;height:16px;vertical-align:-3px;margin-right:2px}.ich-pay strong{display:block;font-size:18px;white-space:nowrap;font-variant-numeric:tabular-nums}.ich-pay small{font-size:12px;color:#cbb08a}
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
.ich-res{position:absolute;left:16px;right:16px;top:9%;text-align:center;pointer-events:none;animation:ichUp .45s cubic-bezier(.2,1.3,.4,1) both}
.ich-res b{display:block;font:800 clamp(46px,14vw,84px)/1.05 ${MIN};color:#ffe2a0}.ich-res span{font-size:17px;color:#f7ecd6}
@keyframes ichUp{from{opacity:0;transform:translateY(22px) scale(.86)}}
.ich-sum{position:absolute;inset:0;overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 60px) 20px 110px;display:flex;flex-direction:column;align-items:center;gap:20px}
.ich-sum h3{font:800 32px/1.2 ${MIN};color:#f3cf86;margin:0}.ich-sum ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:460px}
.ich-sum li{width:96px;background:#fbf3e2;color:var(--c);border-radius:4px;text-align:center;padding:12px 0 8px;font:800 40px/1 ${MIN}}.ich-sum li small{display:block;font:500 12px/1 var(--f-ui);color:#7c6655;margin-top:8px}
@media(prefers-reduced-motion:reduce){.ich-res{animation:none}.ich-t{transition:none}}
.ichp{display:inline-block;flex:none;background:center/contain no-repeat;border-radius:4px;vertical-align:middle}.ichp.t{display:inline-grid;place-items:center;background:#e6d3ae;color:#6d3a1c;font:700 16px/1 var(--f-ui);font-style:normal;white-space:nowrap;overflow:hidden}.ichp.b{overflow:hidden}.ichp .bic{width:100%;height:100%;display:block}
button.ich-pz{border-left:0;border-right:0;border-bottom:0;font:inherit;display:block;width:100%}
.ich-pz .pp{display:flex;justify-content:center;gap:6px;margin:8px 0 9px;min-height:44px}.ich-pz .pp>span{margin:0;position:relative;line-height:0;padding:0}.ich-pz .pp .no{opacity:.22;filter:grayscale(1)}
.ich-pz .rn{position:absolute;left:50%;bottom:-3px;transform:translateX(-50%);background:var(--c);color:#fff;font:700 10px/1 var(--f-ui);font-style:normal;padding:3px 5px;border-radius:3px;white-space:nowrap}
.ich-small button.ich-pz{display:flex;align-items:center;gap:7px;padding:7px 8px}.ich-small .ich-pz .col{display:block;margin:0;min-width:0}.ich-small .ich-pz .col b{font-size:22px}.ich-small .ich-pz .col em{display:block;margin-top:5px;white-space:nowrap}
.ich-pz.last{display:flex!important;align-items:center;gap:12px;text-align:left;margin-top:8px;border-top-width:3px;padding:8px 12px}.ich-pz.last b{font-size:23px;white-space:nowrap}.ich-pz.last span{margin:0;flex:1;font-size:13px}
.ich-ov{position:absolute;inset:0;z-index:3;background:rgba(14,3,2,.72);display:flex;align-items:flex-end;justify-content:center}.ich-card{background:#fbf3e2;color:#33211a;width:100%;max-width:520px;max-height:76%;overflow-y:auto;border-radius:10px 10px 0 0;padding:18px 18px calc(env(safe-area-inset-bottom,0px) + 18px);touch-action:pan-y}@media(min-width:700px){.ich-ov{align-items:center}.ich-card{border-radius:10px}}
.ich-card h3{font:800 26px/1.2 ${MIN};margin:0 0 4px}.ich-card h4{font-size:14px;margin:16px 0 8px;color:#7c5a3c}.ich-li{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:12px 8px}.ich-li div{text-align:center;font-size:13px;line-height:1.35;overflow-wrap:anywhere}.ich-li i{margin-bottom:4px}
.ich-card .ich-go{margin-top:20px}
.ich-got{display:flex;flex-wrap:wrap;gap:8px 16px;justify-content:center;margin-top:10px}.ich-got div{display:flex;align-items:center;gap:8px;font-size:18px;font-weight:700}.ich-got i{background-color:#fbf3e2}.ich-res small{display:block;margin-top:8px;font-size:14px;color:#e7cfa8}
.ich-sum li .ichp{margin-top:8px}.ich-sum li em{display:block;font:500 12px/1.35 var(--f-ui);color:#33211a;margin:6px 4px 0;overflow-wrap:anywhere}
.ichs-top{position:absolute;left:14px;right:14px;top:calc(env(safe-area-inset-top,0px) + 12px);display:flex;justify-content:space-between;align-items:center;font:800 30px/1 ${MIN}}.ichs-top .ich-x{color:#fff}
.ichs-im{position:absolute;left:0;right:0;top:0;bottom:180px;display:grid;place-items:center;pointer-events:none}.ichs-im .ichp{background-color:#fbf3e2;border-radius:10px;border:14px solid #fbf3e2}
.ichs-n{position:absolute;top:40%;width:52px;height:52px;border-radius:50%;border:1px solid rgba(243,207,134,.5);background:rgba(30,6,4,.6);color:#fff;font-size:28px;line-height:1}
.ichs-p{position:absolute;left:0;right:0;bottom:0;background:#1a0605;border-top:1px solid rgba(243,207,134,.3);padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 14px);text-align:center}.ichs-p b{display:block;font-size:20px;color:#fff3da}.ichs-p small{display:block;margin-top:4px;font-size:13px;color:#d9bf98}
.ichs-l{display:flex;gap:7px;overflow-x:auto;margin-top:10px;touch-action:pan-x}.ichs-l button{flex:none;padding:4px;background:#fbf3e2;border:2px solid transparent;border-radius:6px;line-height:0}.ichs-l button:first-child{margin-left:auto}.ichs-l button:last-child{margin-right:auto}.ichs-l button[aria-pressed=true]{border-color:#e8a21d}
.ied>*{min-width:0}.ied{display:grid;grid-template-columns:minmax(0,1fr);gap:22px;max-width:760px;margin:0 auto}.ied h4{margin:0 0 8px;font-size:15px;color:#f3cf86}.ied-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.ied-f label{display:grid;gap:5px;font-size:13px;color:#e7cfa8}
.ich input{box-sizing:border-box;width:100%;min-height:44px;border:1px solid rgba(243,207,134,.35);background:rgba(0,0,0,.3);color:#fff6e2;border-radius:6px;padding:8px 11px;font:500 16px/1.2 var(--f-ui);user-select:text;-webkit-user-select:text}
.ied-s{display:grid;gap:8px}.ied-r{display:flex;align-items:center;gap:12px;background:#fbf3e2;color:#33211a!important;border:0;border-left:6px solid var(--c);border-radius:5px;padding:9px 12px;text-align:left;width:100%;min-height:64px}.ied-r b{font:800 23px/1 ${MIN};color:var(--c);flex:0 0 3.4em}.ied-r b small{font:500 12px/1 var(--f-ui);display:block;margin-top:5px;color:#7c6655}.ied-r .q{display:flex;gap:4px;flex:none}.ied-r .d{flex:1;min-width:0;font-size:14px;line-height:1.4}.ied-r .d small{color:#7c6655;font-size:12.5px}.ied-r .e{color:#b02a1c;font-weight:700}.ied-r .g{flex:none;color:#7c5a3c;font-size:14px}
.ied-c{display:flex;align-items:center;gap:12px;min-height:44px;font-size:16px;cursor:pointer}.ied-c input{width:24px;height:24px;min-height:0;accent-color:#d8382a;flex:none}
.ied-m{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ied-m button{min-height:48px;border:1.5px solid rgba(243,207,134,.3);background:none;border-radius:6px;font-size:15px}.ied-m button[aria-pressed=true]{background:#f3cf86;color:#4a120c;font-weight:700}
.ied-p{display:grid;gap:6px}.ied-p div{display:grid;grid-template-columns:auto 1fr 74px auto;align-items:center;gap:10px;background:rgba(0,0,0,.24);border-radius:6px;padding:6px 8px;font-size:15px}.ied-p input{text-align:center;padding:6px}.ied-p button{min-width:44px;min-height:44px;border:0;background:none;color:#f0a898}
.ied-t{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;touch-action:pan-x;scrollbar-width:thin}.ied-t button{flex:none;min-height:42px;padding:0 14px;border-radius:5px;border:1px solid rgba(243,207,134,.3);background:none;font-size:14px}.ied-t button[aria-pressed=true]{background:#f3cf86;color:#4a120c;font-weight:700}
.ied-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:8px}.ied-g button{border:2px solid transparent;background:rgba(251,243,226,.94);color:#33211a!important;border-radius:6px;padding:8px 4px 7px;font-size:12px;line-height:1.3;overflow-wrap:anywhere;display:flex;flex-direction:column;align-items:center;gap:5px;min-height:92px}.ied-g button[aria-pressed=true]{border-color:#e8a21d;background:#ffe6a6;box-shadow:0 0 0 2px #e8a21d}
.ied-row{display:flex;gap:9px;max-width:760px!important}.ied-row .ich-go{flex:1}.ied-row .s{min-height:52px;padding:0 16px;border-radius:6px;background:none;border:1.5px solid rgba(243,207,134,.45);font-size:15px}
.ied-n{font-size:13px;line-height:1.65;color:#cbb08a;margin:8px 0 0}`;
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
  x.textAlign="right"; x.fillText("第"+s+"季",944,132); x.font=`800 50px ${MIN}`; x.textAlign="left"; x.fillText(no?"No."+String(no).padStart(3,"0"):"最後賞",300,456);
  /* 左邊撕口 */
  x.fillStyle="#fff1d2"; x.fillRect(62,80,150,CH-160); x.fillStyle="#b3221a"; x.font=`800 76px ${MIN}`; x.textAlign="center"; x.fillText("撕",137,250); x.fillText("開",137,338);
  x.lineWidth=9; x.strokeStyle="#b3221a"; x.lineCap="round"; for(let i=0;i<3;i++){ x.beginPath(); x.moveTo(96+i*32,382); x.lineTo(114+i*32,400); x.lineTo(96+i*32,418); x.stroke(); }
  x.lineCap="butt"; x.fillStyle="rgba(70,8,4,.5)"; for(let q=4;q<CW;q+=15){ x.fillRect(q,24,8,3.4); x.fillRect(q,CH-27,8,3.4); } }
function inside(c,m,g,no,s,pz){ const x=c.getContext("2d"), k=m.getContext("2d"), hi=HI.includes(g), cx=640, cy=290;
  x.fillStyle="#f7ecd8"; x.fillRect(0,0,CW,CH);
  x.save(); x.translate(cx,cy); for(let i=0;i<48;i++){ x.rotate(Math.PI/24); x.fillStyle=INK[g]; x.globalAlpha=hi?.12:.05; x.beginPath(); x.moveTo(0,0); x.lineTo(1100,-34); x.lineTo(1100,34); x.fill(); } x.restore();
  x.strokeStyle=INK[g]; x.lineWidth=3; x.globalAlpha=.65; x.strokeRect(34,52,CW-68,CH-104); x.globalAlpha=1;
  k.globalCompositeOperation="lighter"; k.fillStyle=k.strokeStyle="#0f0";
  if(hi){ x.fillStyle="#e9bf6a"; for(const p of [x,k]){ p.beginPath(); p.arc(cx,cy,204,0,7); p.arc(cx,cy,184,0,7,true); p.fill(); } if(g==="A"||g==="L"){ k.save(); k.translate(cx,cy); for(let i=0;i<48;i++){ k.rotate(Math.PI/24); k.beginPath(); k.moveTo(0,0); k.lineTo(1100,-34); k.lineTo(1100,34); k.lineTo(0,0); k.fillStyle="#006000"; k.fill(); } k.restore(); } }
  k.globalCompositeOperation="source-over";
  x.fillStyle="#f7ecd8"; if(hi){ x.beginPath(); x.arc(cx,cy,184,0,7); x.fill(); k.fillStyle="#f00"; k.save(); k.globalCompositeOperation="multiply"; k.beginPath(); k.arc(cx,cy,184,0,7); k.fill(); k.restore(); }
  x.fillStyle=INK[g]; x.textAlign="center"; if(g==="L"){ x.font=`800 112px ${MIN}`; x.fillText("最後賞",cx,cy+40); } else { x.font=`800 320px ${MIN}`; x.fillText(g,cx-34,cy+112); x.font=`800 92px ${MIN}`; x.fillText("賞",cx+(g==="A"||g==="D"?116:104),cy+112); }
  x.textAlign="left"; x.fillStyle="#6b5547"; x.font=`800 38px ${MIN}`; x.fillText("第"+s+"季",74,130); if(no) x.fillText("No."+String(no).padStart(3,"0"),74,180);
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

/* 整個網頁只開一個（12/27 22:05 主委「一番賞 手機的人一直閃退」）：以前每撕一次就開一個新的 WebGL 畫布再丟掉，iPhone 不會馬上還記憶體，連撕幾次就被系統關掉。
   現在撕完只是收起來（縮成 1×1），下次接著用；手機不開多重取樣，畫布小三倍。 */
const PHONE=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent));
let ZZ=null;
function Tear(host){ if(ZZ&&!ZZ.bad()){ ZZ.wake(host); return ZZ; } return ZZ=newTear(host); }
function newTear(host){ const cv=document.createElement("canvas"); host.prepend(cv);
  const gl=cv.getContext("webgl",{alpha:true,antialias:!PHONE,premultipliedAlpha:true,powerPreference:"high-performance"}); if(!gl){ cv.remove(); return null; }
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
  const CAM=5.4; let vw=1, vh=1, half=1.2, dead=false, bad=false, raf=0, last=0;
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
  cv.addEventListener("webglcontextlost",e=>{ e.preventDefault(); bad=true; X.lost&&X.lost(); });
  fit(); raf=requestAnimationFrame(tick);
  return { X, set, step, draw, stop(){ cancelAnimationFrame(raf); }, auto(){ X.auto=true; },
    bad:()=>bad||gl.isContextLost(),
    wake(h){ if(!dead) this.end(); host=h; dead=false; id=null; host.prepend(cv); addEventListener("resize",fit); fit(); last=0; raf=requestAnimationFrame(tick); },
    end(){ if(dead) return; dead=true; cancelAnimationFrame(raf); removeEventListener("resize",fit); X.st="idle"; X.onDone=X.onGrab=X.lost=null; cv.remove(); cv.width=cv.height=1; } }; }

/* ================= 獎品模型 =================
   借遊戲本身的 3D（renderer、人物、家具模型），跟進商店同一套，離開就還。人物身上的東西用自己的角色試穿。
   T、scene、renderer 等由主程式的 ichi26.env 給 */
const styleOf=w=>{ const m=w.t==="x"&&w.k.match(/^(clo|silk|couturec)(\d+)$/); return m?{clo:18,silk:51,couturec:77}[m[1]]+ +m[2]:w.k==="prismgown"?76:0; };
const eqOf=w=>{ const k=w.k; if(w.t!=="acc"&&!/^(coutureh|coutureb|prismhat|prismpibo)/.test(k)) return null; const i={head:0,hand:1,mouth:2,pet:3,back:4}[(ACC[k]||{}).slot]; if(i==null) return null; const e=[0,0,0,0,0]; e[i]=k; return e; };
const furnOf=w=>{ if(w.t!=="x") return null; const F=ROOMX.FURN; let m; if(m=w.k.match(/^furn(\d+)$/)) return F[+m[1]]; if(m=w.k.match(/^noel([1-8])$/)) return F.find(f=>f.id==="noel0"+m[1]); return /^cozy/.test(w.k)?F.find(f=>f.gift===w.k):null; };
const wears=w=>!!(styleOf(w)||eqOf(w)||/^hst\d/.test(w.k)&&w.t==="x"), models=w=>wears(w)||!!furnOf(w)||w.t==="pk"&&w.c==="f"||w.t==="x"&&/^rod\d/.test(w.k);
function dress(av,w){ const l=G.me.look.slice(), st=styleOf(w); if(st){ l[3]=st; l[14]=0; } else if(l[3]>=51) l[3]=3; if(/^hst/.test(w.k)) l[1]=25+ +w.k.slice(3); av._shopTry=true; av.isMe=true; try{ av.setLook(l); }finally{ av.isMe=false; av._shopTry=false; } av.setAcc(eqOf(w)||[0,0,0,0,0]); }
function room(){ const R=new T.Scene(); R.environment=scene.environment; R.background=new T.Color("#3a120d"); R.add(new T.HemisphereLight("#fff4ea","#4a3038",.42)); const a=new T.DirectionalLight("#fff1dc",.72); a.position.set(1.6,3,3); R.add(a); const b=new T.DirectionalLight("#ffc9a0",.35); b.position.set(-2.5,2,-2); R.add(b); return R; }
const person=R=>{ const av=new Avatar(G.me.look.slice(),{npc:true,x:0,z:0}); scene.remove(av.root); if(av.label) av.label.visible=false; R.add(av.root); av.root.position.set(0,0,0); return av; };
/* 服裝、髮型沒有現成的圖：穿在人身上拍一張小照片，一次做一張 */
const TH={url:{},q:[],R:null,av:null,rt:null,run:0};
function shotOf(w){ const id=w.t+w.k; if(TH.url[id]) return TH.url[id]; if(!TH.q.some(q=>q.t+q.k===id)) TH.q.push({t:w.t,k:w.k,n:0}); if(!TH.run){ TH.run=1; requestAnimationFrame(shoot); } return ""; }
function shoot(){ if(!el){ shotEnd(); return; } const w=TH.q[0]; if(!w){ TH.run=0; return; } if(STG||tear){ setTimeout(shoot,400); return; }
  try{ if(!TH.R){ TH.R=room(); TH.av=person(TH.R); TH.rt=new T.WebGLRenderTarget(128,128); TH.rt.texture.encoding=T.sRGBEncoding; TH.cam=new T.PerspectiveCamera(24,1,.05,20); }
    if(TH.on!==w){ TH.on=w; dress(TH.av,w); const hd=/^hst/.test(w.k), b=/^hst/.test(w.k)?[1.12,1.9]:[.74,3.7]; TH.av.root.rotation.y=-.35; TH.cam.position.set(0,b[0]+.12,b[1]); TH.cam.lookAt(0,b[0],0); TH.cam.updateProjectionMatrix(); }
    const M=window.MZ_MEM35, h0=M?M.hits:0, rt0=renderer.getRenderTarget(); renderer.setRenderTarget(TH.rt); renderer.clear(); renderer.render(TH.R,TH.cam); const wait=M&&M.hits>h0; w.n++;
    if((!wait&&w.n>4)||w.n>150){ const d=new Uint8Array(128*128*4), c=document.createElement("canvas"); renderer.readRenderTargetPixels(TH.rt,0,0,128,128,d); c.width=c.height=128; const x=c.getContext("2d"), im=x.createImageData(128,128); for(let y=0;y<128;y++) im.data.set(d.subarray(y*512,y*512+512),(127-y)*512); for(let i=3;i<im.data.length;i+=4) im.data[i]=255; x.putImageData(im,0,0); const id=w.t+w.k; TH.url[id]=c.toDataURL("image/jpeg",.85); TH.q.shift(); el.querySelectorAll('[data-shot="'+id+'"]').forEach(i=>{ i.style.backgroundImage="url("+TH.url[id]+")"; i.textContent=""; }); }
    renderer.setRenderTarget(rt0); }catch(e){ console.warn("ichi shot",e); try{ renderer.setRenderTarget(null); }catch(_){} TH.q.shift(); }
  requestAnimationFrame(shoot); }
function shotEnd(){ TH.run=0; TH.q=[]; TH.on=null; if(TH.R){ TH.R.remove(TH.av.root); try{ AV_ALL.delete(TH.av); TH.av.dispose(); }catch(e){} TH.rt.dispose(); TH.R=TH.av=TH.rt=null; } }
const pic=(w,s)=>{ const h=G.pic(w,s); if(w.t!=="x"||!(/^hst/.test(w.k)||/^(clo|silk)/.test(w.k))) return h; const u=shotOf(w); return '<i class="ichp'+(u?"":" t")+'" data-shot="'+w.t+w.k+'" style="width:'+s+'px;height:'+s+'px;background-size:cover;'+(u?"background-image:url("+u+")":"")+'"></i>'; };
/* 展示台：L = [{w,tag}]，左右換、拖著轉。有模型的看模型，沒有的看圖 */
let STG=null;
function stage(g,L,i){ if(STG||!L.length) return; if(SHOPX.on) return detail(g,1); const R=room(), cam=new T.PerspectiveCamera(30,1,.05,40), spot=new T.Group(); R.add(spot);
  const pod=new T.Mesh(new T.CylinderGeometry(.66,.72,.12,48),new T.MeshStandardMaterial({color:"#4a0f0a",roughness:.55})), ring=new T.Mesh(new T.TorusGeometry(.67,.014,8,64),new T.MeshStandardMaterial({color:"#e6b864",roughness:.3,metalness:.8})); pod.position.y=-.06; ring.rotation.x=Math.PI/2; R.add(pod,ring);
  let av=null, rot=-.4, spin=.35, drag=null, focus=[.75,1.75], n=0; const o={exposure:.78}; mini3d(false); el.style.visibility="hidden"; const box=SHOPX.enter("ichi",o); STG=o;
  box.insertAdjacentHTML("beforeend",'<div class="ichs-top"><b style="color:'+(g==="L"?"#f3cf86":"#fff3da")+'">'+title(g)+'</b><button class="ich-x" data-s="x" aria-label="回去">✕</button></div><div class="ichs-im"></div>'+(L.length>1?'<button class="ichs-n" data-s="-1" style="left:12px" aria-label="上一個">‹</button><button class="ichs-n" data-s="1" style="right:12px" aria-label="下一個">›</button>':"")+'<div class="ichs-p"><b></b><small></small><div class="ichs-l"></div></div>'); const $=q=>box.querySelector(q);
  const empty=()=>{ while(spot.children.length) spot.remove(spot.children[0]); if(av) av.root.visible=false; };
  const fit=(m,max)=>{ const q=new T.Group(); q.add(m); q.updateMatrixWorld(true); const b=new T.Box3().setFromObject(q), s=b.getSize(new T.Vector3()), c=b.getCenter(new T.Vector3()), k=max/Math.max(s.x,s.y,s.z,.01); m.position.x-=c.x; m.position.y-=b.min.y; m.position.z-=c.z; q.scale.setScalar(k); empty(); spot.add(q); focus=[s.y*k/2,Math.max(s.y*k,Math.hypot(s.x,s.z)*k)*1.12]; };
  const show=()=>{ const {w,tag}=L[i], my=++n; rot=-.4; spin=.35; empty(); $(".ichs-p b").innerHTML=wn(w); $(".ichs-p small").textContent=tag; $(".ichs-l").querySelectorAll("button").forEach((b,k)=>b.setAttribute("aria-pressed",k===i)); const im=$(".ichs-im"), has=models(w); im.innerHTML=has?"":pic(w,180); pod.visible=ring.visible=has;
    try{ if(wears(w)){ if(!av) av=person(R); av.root.visible=true; dress(av,w); const e=eqOf(w); if(/^hst/.test(w.k)||e&&(e[0]||e[2])) focus=[1.02,1.4]; else { focus=[.72,1.75]; if(e&&e[4]) rot=Math.PI-.5; } }
      else if(w.t==="x"&&/^rod/.test(w.k)) fit(G.rod(+w.k.slice(3)),1.4);
      else if(w.t==="pk"){ const f=G.fish(w.k); let k=0; const go=()=>{ if(STG!==o||my!==n) return; if(!LIFE.fishReady()&&!/^mf/.test(w.k)&&k++<40){ LIFE.fishMeshOf(f); setTimeout(go,250); return; } const m=LIFE.fishMeshOf(f); m.rotation.y=Math.PI/2; fit(m,1.1); }; go(); }
      else if(has) ROOMX.model(furnOf(w),sc=>{ if(STG===o&&my===n) fit(sc.clone(true),1.35); }); }catch(e){ console.warn("ichi model",e); im.innerHTML=G.pic(w,180); } };
  $(".ichs-l").innerHTML=L.length>1?L.map((q,k)=>'<button data-s="g" data-k="'+k+'">'+pic(q.w,44)+'</button>').join(""):"";
  box.addEventListener("click",e=>{ const b=e.target.closest("[data-s]"); if(!b) return; const s=b.dataset.s; if(s==="x") SHOPX.leave(); else { i=s==="g"?+b.dataset.k:(i+ +s+L.length)%L.length; show(); } });
  const tl=$(".shx-touch"); tl.style.cssText="position:absolute;inset:0"; tl.addEventListener("pointerdown",e=>{ drag={x:e.clientX,r:rot}; spin=0; }); addEventListener("pointermove",o.mv=e=>{ if(drag) rot=drag.r+(e.clientX-drag.x)*.012; }); addEventListener("pointerup",o.up=()=>{ drag=null; });
  o.update=dt=>{ rot+=spin*dt; spot.rotation.y=rot; if(av&&av.root.visible){ av.root.rotation.y=rot; av.t+=dt; } };
  o.render=()=>{ const asp=innerWidth/innerHeight, vt=Math.tan(cam.fov*Math.PI/360), ph=$(".ichs-p").offsetHeight/innerHeight, top=70/innerHeight, fr=Math.max(.3,1-ph-top); const d=Math.max(focus[1]/(2*vt*fr),focus[1]*.82/(2*vt*asp)); cam.aspect=asp; const y=focus[0]-(ph-top)*d*vt; cam.position.set(0,y+.18*d*.35,d); cam.lookAt(0,y,0); cam.updateProjectionMatrix(); renderer.render(R,cam); };
  o.dispose=()=>{ for(const m of [pod,ring]){ m.geometry.dispose(); m.material.dispose(); } removeEventListener("pointermove",o.mv); removeEventListener("pointerup",o.up); empty(); if(av) R.remove(av.root); STG=null; if(el){ el.style.visibility=""; setTimeout(()=>{ if(el) G.busy(true); },0); } };
  show(); }
const prizes=g=>slots(g).flatMap((P,i)=>P.l.map(w=>({w,tag:("ABC".includes(g)?"第 "+(i+1)+" 個"+(D.slot[g][i]?"":"（已抽走）"):"抽走第 100 張的人拿到")+(P.l.length>1?P.r?"　從 "+P.l.length+" 樣隨機拿一樣":"　整組 "+P.l.length+" 樣都有":"")})));

/* 可以付的三種 */
const PAY=["coin","pearl","tok"], PN={coin:"平安幣",pearl:"月光珠子",tok:"扭蛋幣"}, purse=k=>k==="pearl"?G.pearls():k==="tok"?G.toks():G.coins();

/* ================= 伺服器 ================= */
let D=null, el=null, main=null, foot=null, ED=null, sel=[], pay="coin", busy=false, poll=0, tear=null, fonts=null;
let PR=null; /* 獎品表很長，版本沒變伺服器就不重送 */
const ask=async b=>{ const v=PR?PR.rev:0, r=await fetch(b?"/ichi":"/ichi?v="+v,b?{method:"POST",headers:{...G.mzHead(),...(b.key?{"x-key":b.key}:{})},body:JSON.stringify({...b,key:undefined,v})}:{headers:G.mzHead(),cache:"no-store"}); const j=await r.json(); if(!r.ok) throw Error("net"); if(j.s){ if(j.pr) PR={rev:j.rev,pr:j.pr}; else j.pr=PR&&PR.rev===j.rev?PR.pr:{}; } return j; };
/* 抽到的東西放進背包。bag.ichiG 記住哪幾張放過了，斷線重來也不會放第二次；放好、存好，才告訴伺服器撕開了 */
let later=false;
function take(t){ const id=t.s+":"+t.no, L=G.bag.ichiG=G.bag.ichiG||[]; if(L.includes(id)) return {}; const R={}; (t.w||[]).forEach((w,i)=>{ let r=0; try{ r=G.give(w); }catch(e){ console.warn("ichi",e); } R[i]=r; if(r==="srv") later=true; }); L.push(id); G.bag.ichiG=L.slice(-300); G.keep(); return R; }
const refresh=async()=>{ if(!el||busy||tear||ED) return; try{ const j=await ask(); if(el&&!busy&&!tear&&j.ok){ const same=D&&JSON.stringify(D)===JSON.stringify(j); if(same) return; D=j; still(); } }catch(e){} };
/* 正在拉畫面時不重畫，放開手停一下再換，才不會拉到一半斷掉 */
let tcT=0, tcOn=0, tcW=0; const still=()=>{ clearTimeout(tcW); if(!el) return; if(tcOn||Date.now()-tcT<900){ tcW=setTimeout(still,400); return; } paint(); };
const rid=()=>{ const a=crypto.getRandomValues(new Uint8Array(12)); return Array.from(a,v=>v.toString(16).padStart(2,"0")).join(""); };
/* 先扣錢、記下這筆，再問伺服器；斷線就留著，下次打開用同一個編號再問，不會扣兩次也不會不見 */
async function settle(P){ let j; try{ j=await ask({op:"buy",s:P.s,nos:P.nos,pay:P.pay,cost:P.cost,rid:P.rid,name:G.me.name||""}); }catch(e){ return null; }
  if(!G.bag.ichiP||G.bag.ichiP.rid!==P.rid) return j; if(!j.got) if(!P.free) G.add(P.pay,P.cost); delete G.bag.ichiP; G.keep(); return j; }
const WHY={taken:"有人先抽走了其中一張，重新選一下",max:"超過這一季每人可以抽的張數了",price:"價錢剛剛改了，請再按一次",shut:"這一季已經結束了"};
async function buy(){ if(busy||!sel.length||!D||!D.px) return; const cost=D.px[pay]*sel.length, have=purse(pay);
  if(!G.me.sp&&have<cost){ G.toast(PN[pay]+"不夠",2200); return; }
  busy=true; paint(); const P=G.bag.ichiP={rid:rid(),s:D.s,nos:sel.slice(),pay,cost,free:G.me.sp?1:0}; G.add(pay,-cost); G.keep();
  const j=await settle(P); busy=false; if(!j){ if(el){ G.toast("連線不穩，這筆先保留，重新打開一番賞會接著處理",3600); paint(); } return; }
  if(j.s) D=j; sel=[]; if(!el) return; if(!j.got){ G.toast(WHY[j.why]||"沒有買到，已經退還",3000); paint(); return; } play(j.got); }

/* ================= 籤紙牆 ================= */
const slots=g=>((D.pr||{})[g]||[]), wn=w=>esc(w.nm)+(w.n>1?" × "+num(w.n):""), title=g=>g==="L"?"最後賞":g+"賞";
const thumb=(P,sz,off)=>P&&P.l.length?'<span class="'+(off?"no":"")+'">'+pic(P.l[0],sz)+(P.l.length>1?'<i class="rn">'+(P.r?"隨機":P.l.length+" 樣")+'</i>':"")+'</span>':"";
function detail(g){ const o=document.createElement("div"), L=slots(g); o.className="ich-ov"; o.innerHTML='<div class="ich-card" role="dialog" aria-label="'+title(g)+'獎品"><h3 style="color:'+INK[g]+'">'+title(g)+'</h3>'+(g==="L"?'<div style="font-size:14px">抽走第 100 張籤紙的人，再多拿一份。</div>':"")
  +L.map((P,i)=>'<h4>'+(L.length>1?"第 "+(i+1)+" 個"+(D.slot[g][i]?"":"（已抽走）")+"　":"")+(P.l.length>1?P.r?"從這 "+P.l.length+" 樣隨機拿到一樣":"這 "+P.l.length+" 樣全部都有":"")+'</h4><div class="ich-li">'+P.l.map(w=>'<div>'+pic(w,56)+'<br>'+wn(w)+'</div>').join("")+'</div>').join("")+'<button class="ich-go">知道了</button></div>'; o.addEventListener("click",e=>{ e.stopPropagation(); if(e.target===o||e.target.closest(".ich-go")) o.remove(); }); el.appendChild(o); }
function paint(){ if(!el||tear||ED) return; const y=main.scrollTop;
  el.querySelector(".ich-top small").textContent=D&&D.s?"第 "+D.s+" 季"+(D.name?"　"+D.name:""):"";
  if(!D||D.none){ main.innerHTML='<p style="text-align:center;margin-top:30vh;font-size:17px;line-height:1.8">'+(D?"下一季的籤紙還在準備，晚點再來看看。":"正在搬籤紙…")+'</p>'; foot.hidden=true; return; }
  const free=D.t.filter(x=>!x).length, un=D.mine.filter(m=>!m.o), room=D.px.max?D.px.max-D.used:N; sel=sel.filter(n=>!D.t[n-1]);
  if(!D.px[pay]) pay=PAY.find(k=>D.px[k])||"coin";
  const card=g=>'<button class="ich-pz'+(D.left[g]?"":" out")+'" style="--c:'+INK[g]+'" data-g="'+g+'"><b>'+g+'<i>賞</i></b><span class="ich-look" style="margin:0;font-size:11px">預覽</span><div class="pp">'+slots(g).map((P,i)=>thumb(P,44,!D.slot[g][i])).join("")+'</div><div class="ich-pip" role="img" aria-label="剩 '+D.left[g]+' 個">'+D.slot[g].map(x=>'<i class="'+(x?"":"no")+'"></i>').join("")+'</div></button>',
    mini=g=>'<button class="ich-pz'+(D.left[g]?"":" out")+'" style="--c:'+INK[g]+'" data-g="'+g+'">'+(slots(g)[0]?'<span style="margin:0;line-height:0;position:relative">'+thumb(slots(g)[0],40).replace(/^<span class="">|<\/span>$/g,"")+'</span>':"")+'<span class="col"><b>'+g+'<i>賞</i></b><em>剩 '+D.left[g]+'</em></span><span class="ich-look" style="margin:0;font-size:11px">預覽</span></button>',
    lastP=D.last&&slots("L")[0];
  main.innerHTML='<div class="ich-in">'+(un.length?'<div class="ich-back"><span>你有 '+un.length+' 張還沒撕開</span><button class="ich-go" style="width:auto;min-height:44px;padding:0 18px;font-size:16px!important" data-i="resume">繼續撕</button></div>':"")
    +'<section><div class="ich-big">'+GR.slice(0,3).map(card).join("")+'</div><div class="ich-small">'+GR.slice(3).map(mini).join("")+'</div>'+(lastP?'<button class="ich-pz last" style="--c:'+INK.L+'" data-g="L"><b>最後賞</b>'+pic(lastP.l[0],40)+'<span>抽走第 100 張的人再拿一份'+(lastP.l.length>1&&lastP.r?"，隨機一樣":"")+'</span></button>':"")+'</section>'
    +'<section class="ich-r"><div class="ich-h"><span>還剩 <b>'+free+'</b> / '+N+' 張</span>'+(free&&!D.off?'<button data-i="rand">幫我選一張</button>':"")+'</div><div class="ich-grid">'+D.t.map((x,i)=>{ const n=i+1; return x===0?'<button class="ich-t'+(sel.includes(n)?" on":"")+'" data-n="'+n+'" aria-pressed="'+sel.includes(n)+'">'+n+'</button>':x===1?'<span class="ich-t gone" style="display:grid;place-items:center" aria-label="'+n+' 號已抽走">'+n+'</span>':'<span class="ich-t open" style="--c:'+INK[x]+';display:grid;place-items:center" aria-label="'+n+' 號 '+x+' 賞">'+x+'</span>'; }).join("")+'</div></section>'
    +(D.win.length?'<section><div class="ich-h"><span>得獎名單</span></div><p class="ich-win">'+D.win.sort((a,b)=>a.g<b.g?-1:a.g>b.g?1:0).map(w=>'<b>'+title(w.g)+'</b>'+esc(w.n)+(w.w?'　'+esc(w.w):'')).join("<br>")+'</p></section>':"")
    +'<p class="ich-rule">全部玩家一起抽同一箱，抽完 '+N+' 張這一季就結束。'+(D.px.max?'每人這一季最多 '+D.px.max+' 張，你抽了 '+D.used+' 張。':"")+'</p></div>';
  main.scrollTop=y; foot.hidden=false; const c=sel.length, end=!free||D.off;
  const on=PAY.filter(k=>D.px[k]), pb=k=>'<button data-i="pay" data-k="'+k+'" aria-pressed="'+(pay===k)+'"><span>'+(k==="pearl"?'<img src="'+G.pearlPic+'" alt="">':"")+PN[k]+'</span><strong>'+num(D.px[k])+'</strong><small>你有 '+(G.me.sp?"無限":num(purse(k)))+'</small></button>';
  foot.innerHTML='<div class="ich-pay" style="grid-template-columns:repeat('+on.length+',1fr)'+(end?";display:none":"")+'">'+on.map(pb).join("")+'</div><div><button class="ich-go" data-i="buy" '+(c&&!busy&&!end?"":"disabled")+'>'+(end?(free?"這一季已經結束":"這一季全部抽完了"):busy?"正在取籤…":c?"抽 "+c+" 張　"+PN[pay]+" "+num(D.px[pay]*c):room>0?"先選籤紙":"這一季的張數用完了")+'</button></div>'; }
function click(e){ const b=e.target.closest("button"); if(!b) return; const a=b.dataset.i; if(a==="x"){ if(ED&&ED.at){ ED.at=null; edPaint(1); } else close(); return; } if(tear||ED) return; if(b.dataset.g){ const g=b.dataset.g, L="ABCL".includes(g)?prizes(g):[]; return L.length?stage(g,L,0):detail(g); } /* A、B、C、最後賞看模型；D、E、F 看圖（主委 12/26 18:21） */
  if(b.dataset.n||a==="rand"){ if(busy||D.off) return; const room=D.px.max?D.px.max-D.used:N, lim=Math.min(10,room); let n=+b.dataset.n; if(!n){ const F=D.t.map((x,i)=>i+1).filter(i=>!D.t[i-1]&&!sel.includes(i)); if(!F.length) return; n=F[Math.floor(Math.random()*F.length)]; }
    if(sel.includes(n)) sel=sel.filter(q=>q!==n); else if(sel.length>=lim){ G.toast(lim<=0?"這一季的張數用完了":room<10?"這一季你還可以抽 "+room+" 張":"一次最多 10 張",2000); return; } else { sel.push(n); G.tone(720,.05,.05,"triangle"); } paint(); }
  else if(a==="pay"){ pay=b.dataset.k; paint(); } else if(a==="buy") buy(); else if(a==="resume") play(D.mine.filter(m=>!m.o)); }

/* ================= 一張一張撕 ================= */
async function play(L){ if(tear) return; const box=document.createElement("div"); tear=box; box.className="ich-tear"; el.appendChild(box);
  await fonts; if(tear!==box) return; const seen={}; const Z=Tear(box); let i=-1;
  const ui=document.createElement("div"); ui.className="ich-ui"; box.appendChild(ui); const told=[];
  const open=q=>{ const r=ask({op:"open",s:q.s,nos:[q.no]}).then(j=>{ if(j.ok&&j.t) D=j; }).catch(()=>{ D.mine.forEach(m=>{ if(m.s===q.s&&m.no===q.no) m.o=1; }); }); told.push(r); };
  const prize=t=>{ const w=t.w||[]; return w.length?w[0].nm+(w.length>1?" 等 "+w.length+" 樣":w[0].n>1?" × "+num(w[0].n):""):""; };
  const finish=()=>{ if(Z) Z.end(); box.classList.add("end"); ui.innerHTML='<div class="ich-sum"><h3>這次抽到</h3><ul>'+L.map(t=>'<li style="--c:'+INK[t.g]+'">'+(t.g==="L"?'<span style="font-size:22px">最後</span>':t.g)+'<br>'+(t.w&&t.w[0]?pic(t.w[0],48):"")+'<em>'+esc(prize(t))+'</em></li>').join("")+'</ul></div><div class="ich-tb"><button class="ich-go" data-q="out">回到籤紙牆</button></div>'; };
  const res=t=>{ if(seen[i]) return; seen[i]=1; const R=take(t); open(t); const hi="LABC".indexOf(t.g); if(hi>=0){ [523,659,784,1047,1319].slice(0,Math.min(5,6-hi)).forEach((f,k)=>G.tone(f,.5,.10,"triangle",k*.09)); } else G.tone(587,.25,.07,"triangle");
    ui.innerHTML='<div class="ich-ttop">'+(L.length>1?(i+1)+" / "+L.length:"")+'</div><div class="ich-res" role="status"><b>'+title(t.g)+'</b><div class="ich-got">'+(t.w||[]).slice(0,6).map((w,k)=>'<div>'+pic(w,52)+'<span>'+wn(w)+(R[k]==="dup"?'<small style="margin:2px 0 0">已經有了，換成 10 枚扭蛋幣</small>':"")+'</span></div>').join("")+'</div>'+((t.w||[]).length?'<small>'+(t.w.length>6?"還有 "+(t.w.length-6)+" 樣，":"")+'已經放進背包</small>':"")+'</div><div class="ich-tb">'+(i<L.length-1?'<button class="s" data-q="all">剩下的全部撕開</button><button class="ich-go" data-q="next">撕下一張</button>':L.length>1?'<button class="ich-go" data-q="sum">看這次抽到的</button>':'<button class="ich-go" data-q="out">回到籤紙牆</button>')+'</div>'; };
  const next=()=>{ i++; const t={...L[i]}; t.pz=prize(t); ui.innerHTML='<div class="ich-ttop">'+(L.length>1?(i+1)+" / "+L.length:"")+'</div><div class="ich-tip">按住籤紙，往右邊撕開</div><div class="ich-tb"><button class="s" data-q="auto">幫我撕</button></div>'; if(Z) Z.set(t); };
  if(Z){ Z.X.onDone=res; Z.X.onGrab=()=>{ const q=ui.querySelector(".ich-tip"); if(q) q.style.opacity=0; }; Z.X.lost=()=>{ if(tear===box&&!box.classList.contains("end")) all(); }; }
  const all=()=>{ for(let k=0;k<L.length;k++) if(!seen[k]){ seen[k]=1; take(L[k]); open(L[k]); } finish(); };
  box.addEventListener("click",async e=>{ const b=e.target.closest("[data-q]"); if(!b) return; e.stopPropagation(); const q=b.dataset.q;
    if(q==="auto"){ if(Z){ b.remove(); const p=ui.querySelector(".ich-tip"); if(p) p.style.opacity=0; Z.auto(); } else res(L[i]); } else if(q==="next") next(); else if(q==="all") all(); else if(q==="sum") finish();
    else if(q==="out"){ b.disabled=true; await Promise.race([Promise.all(told),new Promise(r=>setTimeout(r,1500))]); if(Z&&!box.classList.contains("end")) Z.end(); box.remove(); tear=null; paint(); refresh(); } });
  box.kill=()=>{ if(Z&&!box.classList.contains("end")) Z.end(); }; api.dbg=Z; next(); }

function frame(){ G.busy(true); el=document.createElement("div"); el.className="ich"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","一番賞"); el.innerHTML='<div class="ich-top"><h2>一番賞</h2><small></small><button class="ich-x" data-i="x" aria-label="離開">✕</button></div><div class="ich-main"></div><div class="ich-foot" hidden></div>';
  document.body.appendChild(el); main=el.querySelector(".ich-main"); foot=el.querySelector(".ich-foot"); el.addEventListener("click",click); el.addEventListener("click",edClick); el.addEventListener("input",edIn); el.addEventListener("change",edIn); tcOn=0; main.addEventListener("touchstart",()=>{ tcOn=1; },{passive:true}); for(const t of ["touchend","touchcancel"]) main.addEventListener(t,e=>{ tcOn=e.touches.length; tcT=Date.now(); },{passive:true}); main.addEventListener("scroll",()=>{ tcT=Date.now(); },{passive:true});
  for(const t of ["pointerdown","touchstart","wheel","keydown"]) el.addEventListener(t,e=>e.stopPropagation(),{passive:true}); }
async function open(){ if(el) return; frame();  
  fonts=fonts||Promise.race([Promise.all([document.fonts.load('800 40px MzMincho',"一番賞A"),document.fonts.load('700 36px "LXGW WenKai TC"',"獎品")]).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
  sel=[]; D=null; paint(); const E0=el;
  try{ if(G.bag.ichiP){ const j=await settle(G.bag.ichiP); if(j) G.toast(j.got?"上次的籤紙拿到了，可以繼續撕":"上次沒有買到，已經退還",3000); } const j=await ask(); if(el!==E0) return; if(!j.ok) throw 0; D=j; paint(); }catch(e){ if(el===E0){ G.toast("連不上伺服器，請再試一次",2400); close(); } return; }
  poll=setInterval(()=>{ if(!document.hidden) refresh(); },10000); }
function close(){ if(!el) return; ED=null; if(STG) SHOPX.leave(); if(later){ later=false; setTimeout(()=>G.gifts(),1200); } clearInterval(poll); if(tear){ tear.kill&&tear.kill(); tear=null; } el.remove(); el=null; shotEnd(); G.busy(false); }

/* ================= 主委：選獎品、上架 =================
   ED = 正在改的設定 {name,px,D,E,last,pr,at,cat,q}；at = null 是總表，不然是正在選的獎項 [g,i]。沒存的留在這台裝置 */
let CATL=null;
const SL=[["A",0],["A",1],["B",0],["B",1],["C",0],["C",1],["D",0],["E",0],["F",0],["L",0]], DK="mz.ichiDraft";
const CATS=["錢幣","頭飾","服裝","背飾","飾品","髮型","家具","昆蟲","魚","挖掘物","坐騎","釣具","料理食材","種植","其他"];
const sname=(g,i)=>title(g)+("ABC".includes(g)?" 第 "+(i+1)+" 個":""), same=(a,b)=>a.t===b.t&&a.k===b.k&&(a.c||"")===(b.c||"");
const draft=()=>{ try{ localStorage.setItem(DK,JSON.stringify({...ED,at:null,q:""})); }catch(e){} };
async function chair(){ if(el) return; frame(); el.querySelector("h2").textContent="設定一番賞"; main.innerHTML='<p style="text-align:center;margin-top:30vh">讀取中…</p>'; const E0=el; let j;
  try{ j=await ask(); if(!CATL) CATL=G.catalog(); }catch(e){ console.warn("ichi",e); if(el===E0){ G.toast("連不上伺服器，請再試一次",2400); close(); } return; } if(el!==E0) return;
  D=j; let d=null; try{ d=JSON.parse(localStorage.getItem(DK)||"null"); }catch(e){}
  const o=j.none?{name:"",px:{coin:10000,pearl:6,tok:80,max:20},cnt:{D:14,E:30},last:0,pr:{}}:j, blank=g=>Array.from({length:"ABC".includes(g)?2:1},()=>({r:0,l:[]}));
  ED=d&&d.pr?d:{name:o.name,px:{...o.px},D:o.cnt.D,E:o.cnt.E,last:o.last,pr:JSON.parse(JSON.stringify(o.pr||{}))}; for(const g of [...GR,"L"]) if(!Array.isArray(ED.pr[g])||ED.pr[g].length!==blank(g).length) ED.pr[g]=blank(g); if(ED.px.tok==null) ED.px.tok=80; ED.at=null; ED.cat="頭飾"; ED.q=""; ED.dirty=!!(d&&d.pr); ED.sure=0; edPaint(); }
const live=()=>D&&!D.none&&D.t.some(x=>!x);
function edPaint(top){ if(!ED||!el) return; const y=top?0:main.scrollTop; foot.hidden=false; el.querySelector(".ich-top small").textContent=ED.at?"":D.none?"還沒上架":live()?"第 "+D.s+" 季　還剩 "+D.t.filter(x=>!x).length+" 張"+(D.off?"　暫停中":""):"第 "+D.s+" 季已經抽完"; el.querySelector("h2").textContent=ED.at?"選獎品":"設定一番賞";
  if(ED.at) edPick(); else edList(); main.scrollTop=y; }
function edList(){ const F=94-ED.D-ED.E, f=(k,t,v,n)=>'<label>'+t+'<input data-f="'+k+'" value="'+esc(v)+'" '+(n?'inputmode="numeric" maxlength="7"':'maxlength="12"')+'></label>';
  const row=([g,i])=>{ const P=ED.pr[g][i], n=P.l.length; return '<button class="ied-r" style="--c:'+INK[g]+'" data-e="slot" data-v="'+g+i+'"><b>'+(g==="L"?"最後":g+"賞")+("ABC".includes(g)?'<small>第 '+(i+1)+' 個</small>':g==="L"?"":'<small>'+(g==="F"?F:ED[g])+' 張</small>')+'</b>'+(n?'<span class="q">'+P.l.slice(0,3).map(w=>pic(w,38)).join("")+'</span><span class="d">'+(n>1?(P.r?"隨機給其中一樣":"全部都給")+'<br><small>共 '+n+' 樣</small>':wn(P.l[0]))+'</span>':'<span class="d e">還沒選獎品</span>')+'<span class="g">'+(n?"更改":"選獎品")+'</span></button>'; };
  main.innerHTML='<div class="ied">'+(ED.dirty?'<p class="ied-n" style="margin:0;color:#f3cf86">有還沒儲存的修改。 <button class="ied-un" data-e="undo" style="background:none;border:0;text-decoration:underline;min-height:40px">放棄修改</button></p>':"")
   +'<section><h4>獎品</h4><div class="ied-s">'+SL.filter(q=>q[0]!=="L").map(row).join("")+'</div></section>'
   +'<section><label class="ied-c"><input type="checkbox" data-e="last" '+(ED.last?"checked":"")+'>有最後賞</label><p class="ied-n" style="margin:0 0 8px">抽走第 100 張的人，除了那一張，再多拿一份最後賞。</p>'+(ED.last?'<div class="ied-s">'+row(["L",0])+'</div>':"")+'</section>'
   +'<section><h4>價錢和規則</h4><div class="ied-f">'+f("coin","一張幾平安幣",ED.px.coin,1)+f("pearl","一張幾顆月光珠子",ED.px.pearl,1)+f("tok","一張幾枚扭蛋幣",ED.px.tok,1)+f("max","每人一季最多幾張",ED.px.max,1)+f("name","這一季的名字（可不填）",ED.name)+'</div><p class="ied-n">價錢填 0 就是不收那一種。每人張數填 0 就是不限。</p></section>'
   +'<section><h4>張數</h4><div class="ied-f">'+f("D","D 賞張數",ED.D,1)+f("E","E 賞張數",ED.E,1)+'</div><p class="ied-n" id="iedF">A、B、C 各 2 張，F 賞是剩下的 '+F+' 張，總共 100 張。'+(live()?"這一季已經洗好籤，改張數要換季才會用到。":"")+'</p></section>'
   +(D.none?"":'<section class="ied-m"><button data-e="log">得獎名單</button><button data-e="off">'+(D.off?"恢復販售":"暫停販售")+'</button></section>')+'</div>';
  foot.innerHTML='<div class="ied-row">'+(live()?'<button class="s" data-e="next">'+(ED.sure?"再按一次就換季":"換新的一季")+'</button>':"")+'<button class="ich-go" data-e="save">'+(busy?"儲存中…":live()?"儲存，馬上生效":"儲存並上架第 "+(D.none?1:D.s+1)+" 季")+'</button></div>'; }
const found=()=>{ const q=ED.q.trim().toLowerCase(); return q?CATL.filter(o=>o.nm.toLowerCase().includes(q)):CATL.filter(o=>o.cat===ED.cat); };
const cells=()=>{ const P=ED.pr[ED.at[0]][ED.at[1]], L=found(); return L.slice(0,240).map(o=>'<button data-e="tog" data-v="'+CATL.indexOf(o)+'" aria-pressed="'+P.l.some(w=>same(w,o))+'">'+pic(o,44)+'<span>'+esc(o.nm)+'</span></button>').join("")+(L.length?"":'<p class="ied-n">找不到「'+esc(ED.q)+'」。</p>')+(L.length>240?'<p class="ied-n" style="grid-column:1/-1">還有 '+(L.length-240)+' 樣，用搜尋找比較快。</p>':""); };
const chosen=()=>{ const P=ED.pr[ED.at[0]][ED.at[1]], n=P.l.length; return (n>1?'<div class="ied-m" style="margin-bottom:10px"><button data-e="mode" data-v="1" aria-pressed="'+!!P.r+'">隨機給其中一樣</button><button data-e="mode" data-v="0" aria-pressed="'+!P.r+'">全部都給</button></div>':"")+(n?'<div class="ied-p">'+P.l.map((w,i)=>'<div>'+pic(w,36)+'<span>'+esc(w.nm)+'</span>'+(G.cap(w)>1?'<input inputmode="numeric" maxlength="7" data-n="'+i+'" value="'+w.n+'" aria-label="'+esc(w.nm)+'數量">':'<span style="text-align:center">1</span>')+'<button data-e="del" data-v="'+i+'" aria-label="拿掉'+esc(w.nm)+'">拿掉</button></div>').join("")+'</div>':'<p class="ied-n" style="margin:0">從下面點一樣或好幾樣。選兩樣以上就能設成隨機。</p>'); };
function edPick(){ const [g,i]=ED.at; main.innerHTML='<div class="ied"><section><h4 style="font:800 26px/1 '+MIN.replace(/"/g,"'")+'">'+sname(g,i)+'</h4><div id="iedC">'+chosen()+'</div></section><section><input id="iedQ" type="search" placeholder="搜尋全部物品" autocomplete="off" value="'+esc(ED.q)+'" style="margin-bottom:10px"><div class="ied-t">'+CATS.filter(c=>CATL.some(o=>o.cat===c)).map(c=>'<button data-e="cat" data-v="'+c+'" aria-pressed="'+(!ED.q&&ED.cat===c)+'">'+c+'</button>').join("")+'</div><div class="ied-g" id="iedG" style="margin-top:8px">'+cells()+'</div></section></div>';
  foot.innerHTML='<div class="ied-row"><button class="ich-go" data-e="done">選好了</button></div>'; const t=el.querySelector(".ied-t"), on=t.querySelector("[aria-pressed=true]"); if(on) t.scrollLeft=on.offsetLeft-t.offsetLeft-90; }
const touch=()=>{ ED.dirty=1; ED.sure=0; draft(); };
function edIn(e){ if(!ED) return; const i=e.target; if(i.id==="iedQ"){ ED.q=i.value; el.querySelector("#iedG").innerHTML=cells(); return; }
  if(i.dataset.n!=null){ const w=ED.pr[ED.at[0]][ED.at[1]].l[+i.dataset.n], n=Math.floor(+i.value); w.n=clamp(n||1,1,G.cap(w)); if(e.type==="change") i.value=w.n; touch(); return; }
  const k=i.dataset.f; if(!k) return; if(k==="name") ED.name=i.value.trim(); else { const n=Math.max(0,Math.floor(+i.value)||0); if(k==="D"||k==="E"){ ED[k]=n; const p=el.querySelector("#iedF"), F=94-ED.D-ED.E; if(p) p.textContent=F>0&&n>0?"A、B、C 各 2 張，F 賞是剩下的 "+F+" 張，總共 100 張。":"D 和 E 加起來最多 93 張，每種至少 1 張。"; } else ED.px[k]=n; } touch(); }
async function edClick(e){ if(!ED) return; const b=e.target.closest("[data-e]"); if(!b||busy) return; e.stopPropagation(); const a=b.dataset.e, v=b.dataset.v, P=ED.at&&ED.pr[ED.at[0]][ED.at[1]], re=()=>{ el.querySelector("#iedC").innerHTML=chosen(); el.querySelectorAll("#iedG [data-e=tog]").forEach(q=>q.setAttribute("aria-pressed",P.l.some(w=>same(w,CATL[+q.dataset.v])))); };
  if(a==="slot"){ ED.at=[v[0],+v[1]]; ED.y=main.scrollTop; ED.q=""; edPaint(1); } else if(a==="done"){ ED.at=null; edPaint(1); main.scrollTop=ED.y||0; }
  else if(a==="cat"){ ED.cat=v; ED.q=""; el.querySelector("#iedQ").value=""; el.querySelectorAll(".ied-t button").forEach(q=>q.setAttribute("aria-pressed",q===b)); el.querySelector("#iedG").innerHTML=cells(); }
  else if(a==="tog"){ const o=CATL[+v], i=P.l.findIndex(w=>same(w,o)); if(i>=0) P.l.splice(i,1); else { if(P.l.length>=40){ G.toast("一個獎項最多選 40 樣",2000); return; } const {cat,...w}=o; P.l.push({...w,n:o.t==="coins"?1000:1}); if(P.l.length===2) P.r=1; } touch(); re(); }
  else if(a==="del"){ P.l.splice(+v,1); touch(); re(); } else if(a==="mode"){ P.r=+v; touch(); re(); }
  else if(a==="last"){ ED.last=b.checked?1:0; touch(); edPaint(); } else if(a==="undo"){ localStorage.removeItem(DK); close(); chair(); }
  else if(a==="log") edLog(); else if(a==="off"){ const j=await send({op:"off",off:D.off?0:1}); if(j){ D=j; edPaint(); } }
  else if(a==="next"){ if(!ED.sure){ ED.sure=1; edPaint(); return; } edSave(1); } else if(a==="save") edSave(0); }
async function edSave(next){ if(94-ED.D-ED.E<1||ED.D<1||ED.E<1){ G.toast("D、E 賞的張數不對，F 賞至少要剩 1 張",2800); return; } if(!PAY.some(k=>ED.px[k])){ G.toast("至少要收一種錢",2600); return; }
  const miss=SL.find(([g,i])=>(g!=="L"||ED.last)&&!ED.pr[g][i].l.length); if(miss){ G.toast(sname(...miss)+"還沒選獎品",2600); return; }
  busy=true; edPaint(); const j=await send({op:"save",name:ED.name,px:ED.px,D:ED.D,E:ED.E,last:ED.last,pr:ED.pr,next}); busy=false; if(!ED) return; if(j){ localStorage.removeItem(DK); D=j; ED.dirty=0; ED.sure=0; G.toast(j.started?"第 "+j.s+" 季上架了":"已儲存，馬上生效",2400); } edPaint(!!j); }
const send=async b=>{ try{ const j=await ask({...b,key:G.ck()}); if(!j.ok){ G.toast(j.locked?"密碼錯太多次，今天先鎖住了":j.why==="count"?"張數加起來要剛好 100 張":j.why==="empty"?sname(j.g,j.i)+"還沒選獎品":"請先在主委工具輸入密碼",2800); return null; } return j; }catch(e){ G.toast("連不上伺服器，沒有儲存",2400); return null; } };
async function edLog(){ const j=await send({op:"log"}); if(!j||!el) return; const o=document.createElement("div"); o.className="ich-ov"; o.innerHTML='<div class="ich-card"><h3>得獎名單</h3><p style="font-size:14px;margin:0 0 12px">第 '+j.s+' 季，抽走 '+j.list.filter(w=>w.no).length+' 張。</p>'+[...GR,"L"].flatMap(g=>j.list.filter(w=>w.g===g)).map(w=>'<p style="margin:0;padding:8px 0;border-top:1px solid #e3d2b4;font-size:14px;line-height:1.5"><b style="color:'+INK[w.g]+'">'+title(w.g)+'</b>　'+esc(w.n)+(w.id?'（'+esc(w.id)+'）':"")+(w.o?"":"　還沒撕")+'<br>'+esc(w.w||"")+'</p>').join("")+'<button class="ich-go">關閉</button></div>'; o.addEventListener("click",e=>{ e.stopPropagation(); if(e.target===o||e.target.closest(".ich-go")) o.remove(); }); el.appendChild(o); }
const api={G,open,close,chair,Tear,get data(){ return D; }}; return api; };
