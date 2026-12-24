/* 沙漠地下城：小工具、亂數、存檔、聲音、操作 */
(function(){
'use strict';
const DG=window.DG=window.DG||{};
const U=DG.U={
  clamp:(x,a,b)=>x<a?a:x>b?b:x, lerp:(a,b,t)=>a+(b-a)*t, sat:x=>x<0?0:x>1?1:x,
  sm:(a,b,x)=>{ const t=U.sat((x-a)/(b-a)); return t*t*(3-2*t); },
  ang:(a,b,t)=>{ let d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI; return a+d*t; },
  dang:(a,b)=>((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI,
  rng(seed){ let s=(seed>>>0)||1; const f=()=>{ s=(s+0x6D2B79F5)|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; f.state=()=>s; f.set=v=>{ s=v|0; }; return f; },
  pick:(a,r=Math.random)=>a[(r()*a.length)|0],
  shuffle(a,r=Math.random){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=(r()*(i+1))|0; [a[i],a[j]]=[a[j],a[i]]; } return a; },
  weigh(list,w,r=Math.random){ let t=0; for(const x of list) t+=w(x); let k=r()*t; for(const x of list){ k-=w(x); if(k<=0) return x; } return list[list.length-1]; },
  esc:s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
  day:()=>new Date(Date.now()+288e5).toISOString().slice(0,10)
};

/* ---------- 存檔：主遊戲給 host.save／host.load（放進 bag.dgn，會跟著帳號走）；單獨開的時候放在這台裝置 ---------- */
const blank=()=>({v:1,gold:0,tal:{},wp:{khopesh:1,spear:1,bow:1},wm:{},wx:{},sup:{},wsel:'khopesh',cards:{},eq:[],dex:{m:{},r:{},b:{}},heat:0,hmax:0,st:{runs:0,clears:0,floor:0,kills:0,best:0},run:null,dl:null,day:{d:'',c:0},opt:{auto:1,shake:1,num:1,vol:1,mus:1},seen:{}});
DG.SV=blank();
DG.loadSave=()=>{ let o=null; try{ o=DG.host&&DG.host.load?DG.host.load():JSON.parse(localStorage.getItem('mz.dgn')||'null'); }catch(e){} const b=blank(); if(o&&typeof o==='object'){ for(const k in b) if(o[k]!==undefined) b[k]=(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&o[k]&&typeof o[k]==='object')?Object.assign(b[k],o[k]):o[k]; } DG.SV=b; return b; };
DG.save=now=>{ try{ if(DG.sim) return; if(DG.host&&DG.host.save) DG.host.save(DG.SV,now); else localStorage.setItem('mz.dgn',JSON.stringify(DG.SV)); }catch(e){} };

/* ---------- 聲音：全部現場合成，不用下載 ---------- */
const A=DG.AU={ac:null,out:null,mus:null,on:true};
A.vol=()=>{ let v=1; try{ v=DG.host&&DG.host.vol?DG.host.vol():1; }catch(e){} return v*(DG.SV.opt.vol==null?1:DG.SV.opt.vol); };
A.init=()=>{ if(A.ac||DG.sim) return; try{ A.ac=(DG.host&&DG.host.audio&&DG.host.audio())||new (window.AudioContext||window.webkitAudioContext)(); const c=A.ac.createDynamicsCompressor(); c.threshold.value=-14; c.ratio.value=5; A.out=A.ac.createGain(); A.out.gain.value=.8; A.out.connect(c); c.connect(A.ac.destination); const n=A.ac.sampleRate, b=A.ac.createBuffer(1,n,A.ac.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; A.nb=b; }catch(e){ A.ac=null; } };
A.resume=()=>{ try{ A.init(); if(A.ac&&A.ac.state!=='running') A.ac.resume(); }catch(e){} };
function osc(f0,f1,dur,g,type,at,dest){ const ac=A.ac, t=ac.currentTime+(at||0), o=ac.createOscillator(), G=ac.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f0,t); if(f1&&f1!==f0) o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur); G.gain.setValueAtTime(0.0001,t); G.gain.linearRampToValueAtTime(g,t+.006); G.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(G); G.connect(dest||A.out); o.start(t); o.stop(t+dur+.02); }
function noise(dur,g,f,q,type,at,f1){ const ac=A.ac, t=ac.currentTime+(at||0), s=ac.createBufferSource(), F=ac.createBiquadFilter(), G=ac.createGain(); s.buffer=A.nb; F.type=type||'bandpass'; F.frequency.setValueAtTime(f,t); if(f1) F.frequency.exponentialRampToValueAtTime(f1,t+dur); F.Q.value=q||1; G.gain.setValueAtTime(g,t); G.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(F); F.connect(G); G.connect(A.out); s.start(t,Math.random()*.6); s.stop(t+dur+.02); }
const last={};
const SFX={
  swing:v=>noise(.13,.16*v,1900,1.2,'bandpass',0,700), heavy:v=>noise(.22,.24*v,900,1,'bandpass',0,240), shot:v=>{ noise(.08,.12*v,3200,2,'bandpass',0,1500); osc(620,340,.09,.06*v,'triangle'); }, orb:v=>osc(520,880,.14,.07*v,'sine'),
  hit:v=>{ osc(190,85,.09,.2*v,'triangle'); noise(.05,.16*v,2400,.8); }, crit:v=>{ osc(260,90,.14,.24*v,'square'); noise(.09,.2*v,3600,.7); osc(1400,900,.1,.06*v,'sine'); }, kill:v=>{ osc(330,60,.2,.16*v,'triangle'); noise(.16,.12*v,900,.7,'lowpass'); },
  dash:v=>noise(.2,.15*v,700,.8,'bandpass',0,2200), hurt:v=>{ osc(150,60,.24,.28*v,'sawtooth'); noise(.12,.18*v,500,.6,'lowpass'); }, coin:v=>{ osc(1318,1318,.07,.05*v,'square'); osc(1760,1760,.13,.05*v,'square',.05); },
  boom:v=>{ osc(120,32,.45,.42*v,'sine'); noise(.4,.36*v,420,.5,'lowpass',0,90); }, thunder:v=>{ noise(.32,.3*v,1700,.4,'lowpass',0,160); osc(80,38,.3,.24*v,'sawtooth'); }, wave:v=>noise(.42,.17*v,420,.7,'bandpass',0,1500), ink:v=>{ osc(420,120,.18,.1*v,'triangle'); noise(.14,.1*v,1200,1); },
  pick:v=>[523,659,784].forEach((f,i)=>osc(f,f,.16,.07*v,'triangle',i*.06)), relic:v=>[392,523,659,784,1047].forEach((f,i)=>osc(f,f,.3,.07*v,'triangle',i*.08)), clear:v=>[523,784,1047].forEach((f,i)=>osc(f,f,.34,.075*v,'triangle',i*.1)), level:v=>[659,880,1175].forEach((f,i)=>osc(f,f,.22,.07*v,'sine',i*.07)),
  ui:v=>osc(740,880,.05,.05*v,'triangle'), no:v=>osc(210,160,.14,.1*v,'square'), door:v=>{ noise(.7,.18*v,220,.6,'lowpass',0,90); osc(70,45,.6,.16*v,'sine'); }, anvil:v=>{ osc(1870,1850,.5,.09*v,'square'); osc(2790,2770,.35,.05*v,'sine'); noise(.05,.24*v,3800,1); }, shield:v=>osc(880,1320,.18,.05*v,'sine'), heal:v=>[659,988].forEach((f,i)=>osc(f,f*1.01,.3,.05*v,'sine',i*.08)),
  roar:v=>{ osc(130,55,.9,.3*v,'sawtooth'); osc(92,40,1,.26*v,'square'); noise(.8,.2*v,320,.5,'lowpass',0,110); }, win:v=>[392,523,659,784,1047,1319].forEach((f,i)=>osc(f,f,.6,.07*v,'triangle',i*.13)), lose:v=>[392,330,262,196].forEach((f,i)=>osc(f,f*.98,.5,.08*v,'triangle',i*.2)), charge:v=>osc(160,520,.5,.07*v,'sawtooth'), tick:v=>osc(1200,1100,.03,.05*v,'square'), spike:v=>noise(.08,.16*v,2800,2), glass:v=>{ noise(.16,.2*v,4200,1.4); osc(2300,1500,.12,.05*v,'triangle'); }
};
A.play=(k,m)=>{ if(!A.ac||DG.sim) return; const v=A.vol()*(m||1); if(v<=.01) return; const n=performance.now(); if(last[k]&&n-last[k]<38) return; last[k]=n; try{ SFX[k]&&SFX[k](v); }catch(e){} };
/* 音樂：一直跟著情況換的小樂隊。鼓、低音、撥弦；戰鬥時鼓變多，王的時候再快一點 */
const HJ=[0,1,4,5,7,8,10], M=A.M={mode:'',next:0,step:0,bar:0,seed:1};
A.music=mode=>{ M.mode=mode||''; };
A.tick=()=>{ if(!A.ac||DG.sim||!M.mode||!DG.SV.opt.mus) return; const v=A.vol()*.5*DG.SV.opt.mus; if(v<=.01) return; const ac=A.ac, now=ac.currentTime; if(M.next<now-.5) M.next=now+.05; const bpm=M.mode==='boss'?132:M.mode==='fight'?112:76, sp=60/bpm/2;
  while(M.next<now+.18){ const at=M.next-now, s=M.step%16, r=()=>{ M.seed=(M.seed*1103515245+12345)&0x7fffffff; return M.seed/0x7fffffff; }, root=M.mode==='boss'?98:M.mode==='camp'?147:110; const note=(i,o)=>root*Math.pow(2,o+HJ[((i%7)+7)%7]/12+Math.floor(i/7));
    if(M.mode==='fight'||M.mode==='boss'){ if(s%8===0||s===6||(M.mode==='boss'&&s===14)) osc(120,46,.2,.3*v,'sine',at); if(s%4===2||(s===13&&r()<.6)) noise(.07,.14*v,1900,1.2,'bandpass',at); if(s%2===1&&r()<.6) noise(.03,.06*v,6500,1,'highpass',at); if(s%4===0) osc(note([0,0,5,4][(M.bar>>1)%4],-1),0,.28,.13*v,'triangle',at); }
    else { if(s===0||s===10) osc(95,46,.24,.16*v,'sine',at); if((s===4||s===12)&&r()<.7) noise(.05,.05*v,1500,1.4,'bandpass',at); if(s===0) osc(note([0,0,3,4][(M.bar>>1)%4],-1),0,1.5,.07*v,'triangle',at); }
    if(r()<(M.mode==='boss'?.55:M.mode==='fight'?.42:.3)){ M.mel=(M.mel||0)+((r()*5)|0)-2; M.mel=Math.max(-2,Math.min(9,M.mel)); const f=note(M.mel,M.mode==='boss'?1:2); osc(f,f*.995,.34,.055*v,'sawtooth',at); osc(f*2,f*2,.14,.022*v,'triangle',at); }
    M.step++; if(M.step%16===0) M.bar++; M.next+=sp; } };

/* ---------- 操作：左手搖桿、右手按鈕、鍵盤 ---------- */
const I=DG.IN={mx:0,mz:0,atk:false,q:{},keys:new Set(),joy:null,lock:0};
I.take=k=>{ const t=I.q[k]; if(!t) return false; delete I.q[k]; return performance.now()-t<260; };
I.press=k=>{ I.q[k]=performance.now(); };
const KM={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};
I.reset=()=>{ I.keys.clear(); I.atk=false; I.q={}; I.joy=null; I.mx=I.mz=0; };
I.read=()=>{ let x=0,z=0; for(const k of I.keys) if(KM[k]){ x+=KM[k][0]; z+=KM[k][1]; } if(I.joy){ x+=I.joy.x; z+=I.joy.z; } const l=Math.hypot(x,z); if(l>1){ x/=l; z/=l; } I.mx=x; I.mz=z; };
I.kd=e=>{ if(!DG.on||e.isComposing) return; const t=e.target; if(t&&/^(INPUT|TEXTAREA)$/.test(t.tagName)) return; const k=e.key.toLowerCase(); let use=true; A.resume();
  if(DG.UI&&DG.UI.key&&DG.UI.key(k,e)){ e.preventDefault(); e.stopPropagation(); return; }
  if(KM[k]) I.keys.add(k); else if(k==='j') I.atk=true; else if(k==='k') I.press('skill'); else if(k===' '||k==='shift') I.press('dash'); else if(k==='l') I.press('ult'); else if(k==='e'||k==='enter') I.press('use'); else use=false;
  if(use){ e.preventDefault(); e.stopPropagation(); } };
I.ku=e=>{ if(!DG.on) return; const k=e.key.toLowerCase(); I.keys.delete(k); if(k==='j') I.atk=false; };
I.bind=()=>{ addEventListener('keydown',I.kd,true); addEventListener('keyup',I.ku,true); addEventListener('blur',I.reset); };
I.unbind=()=>{ removeEventListener('keydown',I.kd,true); removeEventListener('keyup',I.ku,true); removeEventListener('blur',I.reset); I.reset(); };
DG.buzz=ms=>{ try{ navigator.vibrate&&navigator.vibrate(ms); }catch(e){} };
})();
