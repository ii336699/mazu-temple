/* 雲湖・相伴 — synchronized foley. Render each short sound once, entirely on device. */
(() => {
  'use strict';
  const rate=24000, TAU=2*Math.PI, {sin,exp,min,max,sqrt}=Math;
  let ctx, bus, last=-1;
  const cues=[];
  function cue(at,len,make,tail=false) {
    cues.push({at,len,end:at+len,make,tail,buffer:null});
  }
  function render(c) {
    if(c.buffer) return c.buffer;
    const b=ctx.createBuffer(1,Math.ceil(rate*c.len),rate), data=b.getChannelData(0);
    let seed=(c.at*123456+11)>>>0;
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    // A damped resonating surface, or a single air bubble with a pitch glide.
    function body(at,len,amp,hz,end=hz,fall=6,rise=.002) {
      let a=0;
      for(let i=0,j=Math.round(at*rate);i<len*rate&&j<data.length;i++,j++) {
        const t=i/rate,u=t/len;
        a+=TAU/rate*(hz+(end-hz)*u);
        data[j]+=amp*min(1,t/rise,(1-u)*24)*exp(-fall*u)*sin(a);
      }
    }
    // Pressure-shaped, band-limited friction. A varying center frequency
    // follows the brush or stream. Two integrators simulate a resonant cavity.
    function air(at,len,amp,hz,end,fall=5,attack=.012,d=.59,grain=.12) {
      let lp=0,bp=0;
      const f=2*sin(Math.PI*hz/rate),g=2*sin(Math.PI*end/rate);
      for(let i=0,j=Math.round(at*rate);i<len*rate&&j<data.length;i++,j++) {
        const t=i/rate,u=t/len,k=f+u*(g-f);
        lp+=k*bp; bp+=k*(rand()*2-1-lp-d*bp);
        const p=min(1,t/attack,(1-u)*6)*exp(-fall*u);
        const flicker=1+grain*(sin(t*44)+.74*sin(t*91)+.47*sin(t*183));
        data[j]+=bp*sqrt(d/k)*amp*p*flicker;
      }
    }
    function bubble(at,a,hz) {
      const len=.027+rand()*.055;
      body(at,len,a,hz,hz*(1.5+rand()*.5),5,.0025);
      air(at,.02,a*.4,2850,1550);
    }
    function peep(at,len,base,v) {
      let p=0;
      for(let i=0,j=Math.round(at*rate);i<len*rate&&j<data.length;i++,j++){
        const t=i/rate,u=t/len;
        p+=TAU/rate*base*(.9+.32*sin(Math.PI*u)-.23*u+.018*sin(t*223));
        data[j]+=v*sin(u*Math.PI)**1.4*(sin(p)+.19*sin(p*2)+.075*sin(p*3));
      }
      air(at,len,v*.25,2650,1750,1,.025);
    }
    c.make(body,air,bubble,peep,rand);
    // Soft, short early reflections under the direct sound.
    for(let i=0;i<data.length;i++) {
      if(i>=869) data[i]+=data[i-869]*.106;
      if(i>=1531) data[i]+=data[i-1531]*.062;
      data[i]*=min(1,(data.length-i)/400);
    }
    c.buffer=b; return b;
  }
  function stepAt(at,wood,power) {
    cue(at,.23,(body,air,b,p,r)=>{
      const j=1+.14*r();
      air(0,.115,.047*power,wood?750:1420,405,5,.003);
      body(.002,.17,.053*power,192*j,101*j,7);
      if(wood) {
        body(.003,.19,.031*power,404*j);
        body(.036,.14,.029*power,263*j,248*j);
        air(.036,.078,.023*power,1850,813,6,.002);
      }else air(.03,.173,.032*power,3130,1602,5,.018,.68,.28);
    });
  }

  function paper(at,len,v) {
    cue(at,len+.12,(body,air,b,p,r)=>{
      air(0,len,.04*v,615,1218,2,.1,.72,.24);
      air(.02,len*.88,.032*v,2940,1360,2,.12,.79,.3);
      for(let t=.05;t<len-.1;t+=.027+r()*.065)
        air(t,.045,.022*v*r(),1130+r()*2000,800,5,.002);
      body(len-.052,.133,.028*v,236,165);
    });
  }

  function ink(at,len,v) {
    cue(at,len+.1,(body,air,b,p,r)=>{
      air(0,len,.034*v,1220,331,1.9,len*.172,.66,.22);
      air(.01,len*.95,.02*v,3040,1581,1.5,len*.147,.76,.3);
      for(let t=.02;t<len*.8;t+=r()*.036+.015)
        air(t,.037,.014*r()*v,1780+r()*1200,1310,4,.002,.52,.23);
    });
  }
  // Foley particles. Short wood impacts, cloth and paper.
  function steps(at,list,gain=.75,wood=false) {
    list.forEach((dt,i)=>stepAt(at+dt,wood,gain*(i%2?.82:1)));
  }
  function rattle(at,gain=1,base=335) {
    cue(at,.21,(o,a,b,p,r)=>{
      const f=base*(.95+.1*r())
      a(0,.076,.029*gain,1760,612,4,.0018,.72);
      o(.002,.136,.035*gain,f,f*.70);o(.004,.085,.019*gain,2.1*f,1.97*f);
      o(.044,.142,.023*gain,f*.73,f*.62);
    });
  }

  function cotton(at,len,v){
    cue(at,len+.03,(o,a)=>{
      a(0,len,.034*v,580,2400,.3,.087,.73,.22)
      a(len*.17,len*.75,.021*v,2730,870,1,.06,.82,.28)
    })
  }
  function chirp(at,s=1,pitch=1750) {
    cue(at,.52,(o,a,b,p)=>{
      p(0,.137,pitch,.031*s);p(.198,.18,pitch*.92,.027*s)
    })
  }
  function cups(at,s=1,f=1820) {
    cue(at,.62,(o,a)=>{
      o(0,.54,.028*s,f);o(.003,.35,.011*s,f*1.635);o(.007,.17,.024*s,265,225);
      a(0,.093,.026*s,2741,1251,6,.002);o(.05,.36,.007*s,f*1.068)
    })
  }
  function wind(at,len,v){
    cue(at,len,(o,a,b,p,r)=>{
      a(0,len,.02*v,306,490,.58,.78,.74,.034)
      a(.07,len*.83,.018*v,2425,1080,.91,.54,.81,.047)
      for(let t=.27;t<len-.42;t+=r()*.24+.02){
        a(t,.14+r()*.26,.009*v*r(),2500+850*r(),1678+710*r(),3,.029,.92,.28)
      }
    },true)
  }


  // The squeak of a toy on a hat.
  function duck(at,v,base=395){
    cue(at,.31,(o,a,b,p,r)=>{
      for(let h=1;h<=5;h++){
        const g=v*[0,.024,.021,.018,.011,.006][h]
        o(0,.124,g,base*h,base*h*1.35,.45,.028)
        o(.096,.145,g*.73,base*h*1.36,base*h*.76,2.93,.008)
      }
      a(0,.22,.033*v,1100,1760,1.3,.025,.25,.34)
    })
  }
  // A rushed entrance, the brass lamp and the screen.
  paper(.03,1,.82);wind(.24,3.78,.72)
  steps(.98,[0,.28,.56,.81,1.03,1.23,1.42,1.63,1.82,2.12,2.48],.90)
  rattle(3.94,.56);cotton(4.21,.54,.73);cotton(6.34,.33,.66)
  rattle(10.21,.72,436);cups(11.2,.51,2127)
  cotton(12.42,.57,.85);rattle(13.3,.62,242);rattle(14.31,.52,356)
  paper(16,.86,.98);wind(16.07,2.46,.42)
  steps(16.63,[0,.32,.67,1.04,1.4],.61,true)
  steps(19.74,[0,.2,.35,.54,.75],.85,true)
  cotton(20.95,.81,.83)
  for(let i=0;i<3;i++)rattle(21.94+.22*i,.85,254+i*42)
  rattle(23.22,.59,347)
  function swish(t,d=.29,g=1){
    cue(t,d,(o,a)=>{a(0,d,.058*g,440,2243,.82,d*.43,.72,.04);a(0,d,.023*g,647,132,.73,d*.56)})
  }
  swish(24.81,.47);rattle(25.36,.78,293);rattle(25.75,1.06,412)
  ;[27.41,27.98,28.45,31.8].forEach((n,i)=>{
    swish(n-.26,.26,1);rattle(n,1.47,i===3?191:306+i*33)
    stepAt(n+.02,true,1.04)
  })
  swish(29.17,.78,.85);cotton(29.94,.58,.87);rattle(30.66,.92,302)
  duck(31.11,1.37,491);duck(31.62,.91,373);swish(31.91,1.34,1.16)
  // Inharmonic bronze gong: an initial blow and a shimmering decay.
  cue(33.28,2.54,(o,a)=>{
    a(0,.15,.065,1732,323,4,.001);o(0,.19,.079,129,68,5)
    ;[179,249,359,397,508,703,966,1329,1890].forEach((hz,i)=>{
      const d=2.49-.133*i
      o(.002,d,.057/(1+i*.38),hz*.974,hz,3.9,.004+i*.001)
      o(.003,d,.025/(1+i*.29),hz*.99,hz*1.034,4.4,.068)
    })
  },true)

  stepAt(33.81,true,1.01);rattle(34.74,1,431)
  steps(35.79,[0,.16,.26,.63,.71,1.13,1.22,1.44],.56,true)
  duck(36.44,.51,471);cotton(37.15,.44,.91)
  paper(37.36,.56,.88)
  steps(37.87,[0,.37,.83,1.13,1.38,1.92,2.33,2.73,3.2,3.64,4.11,4.56,4.89],.59,true)
  cups(38.34,.5,2139);cups(40.53,.52,1575);cups(42.94,.43,1896)
  cotton(43.82,.72,.74)
  // Stomach rumble underneath the two queens' line.
  cue(44.64,.98,(o,a,b)=>{
    a(0,.87,.044,157,83,.79,.2,.99,.63)
    o(.065,.66,.046,125,73,1.15,.13)
    ;[0,.084,.24,.33,.42,.46,.59].forEach((u,i)=>b(.15+u,.051,139+i*11))
  })
  rattle(45.63,.49,373)
  ;[47.17,50.38,53.45].forEach((s,i)=>{
     cotton(s+.12,.54,.81)
     steps(s+.3,[0,.43,1.58],.55,true)
     cups(s+.84,.68,1541+i*330)
     rattle(s+1.85,.57,313+i*38)
  })
  cue(55.86,.65,(o,a,b)=>{
    a(.03,.22,.043,1440,525,.92,.03,.6,.19)
    b(.22,.061,622);b(.29,.048,524);b(.39,.04,380)
    o(.41,.19,.051,284,172,3)
  })
  cups(56.68,.72,2533);cups(56.91,.45,3013);cotton(57.36,.57,.93)


  wind(58.87,3.77,.63);cups(60.71,.49,1479)
  swish(63.29,.45,.75);stepAt(63.91,true,.9)
  steps(65.15,[0,.43,.9,1.39,1.84,2.32,2.79],.78,true)
  wind(67.7,3.39,.65);cups(69.37,.61,1657)
  // The old cherry tree, firefly lantern, shadow tag, harness bells.
  wind(71,4.4,.53);cups(71.7,.54,2312);cups(72.22,.34,2723)
  chirp(74.23,.42);rattle(75.17,.48,448)
  // A soft fawn call under the moon, before the fox's first footfall.
  cue(76.7,.66,(o,a,b,p)=>{
    p(.01,.51,707,.047)
    a(.02,.44,.007,1860,1380,1,.07,.78,.13)
  })
  steps(78.43,[0,.32,.67,.83,1.18,1.61,2.04,2.37,2.73,3.09,3.46],.5,true)
  cups(82.99,.67,2369);chirp(83.53,.66,1272)
  cups(85.41,.53,1877);rattle(86.05,.48,326);swish(88.65,.65,.54)
  ;[91,91.45,92.1,92.58,93.33,93.86,94.58].forEach((t,i)=>{swish(t-.35,.28,.37);rattle(t,i>4?1.14:.74,i%2?237:511)})
  chirp(97.24,.68,1344)
  steps(99.32,[0,.27,.55,.78,1.05,1.37],.63,true)
  wind(101.45,5.84,.93)
  for(let i=0;i<16;i++){
    let s=.71-.023*i,at=101.78+i*.367
    cups(at,s,2410+61*(i%3));cups(at+.082,s*.66,3305);stepAt(at+.15,false,s)
  }
  cotton(109.12,.72,.94);rattle(109.63,.49,281)
  // A sleeping breath. The blanket rustles, then just the song.
  for(let i=0;i<2;i++)cue(111.99+2.97*i,2.38,(o,a)=>{
    a(0,.94,.032,186,322,1,.37,.7,.42);o(0,.98,.014,101,106,1.04,.41)
    a(1.18,1.18,.025,665,213,.96,.32,.8,.16)
  })
  cotton(115.42,1.64,.67);cotton(118.33,.88,.57);cotton(120,1.42,.52)
  ink(124.08,.88,.67)
  paper(129.78,.87,.82)
  wind(129.58,4.1,.54);chirp(130.75,.43,1771)
  // Three dry timer clicks. The shutter has two distinct curtains and
  // a short spring return. Muting and scrubbing use the same foley bus.
  for(const t of [132,133,134])cue(t,.21,(o,a)=>{
    a(0,.036,.048,3300,1780,5,.001,.75,.12)
    o(.002,.125,.063,1124,1080,5,.001)
    o(.004,.079,.027,2320,2114,6,.001)
  })
  cue(135,.43,(o,a)=>{
    a(0,.043,.15,3120,950,4,.0008,.6,.08)
    o(.003,.058,.099,524,219,5,.001)
    a(.024,.068,.088,1430,813,4,.0013,.47,.23)
    a(.092,.076,.138,4391,1249,4,.0007,.66,.12)
    o(.092,.098,.127,271,141,5,.001)
    a(.113,.183,.074,2141,399,4,.002,.56,.24)
    o(.145,.115,.019,1923,1779,6,.001)
  })
  ink(135.28,1.21,1.01);ink(136.24,1.12,.71)
  ;[137.51,137.94,138.35,139.06,139.68,140.28,140.85,141.39,141.9,142.42].forEach((t,i)=>
    ink(t,[.322,.304,.412,.48,.358,.404,.375,.29,.31,.42][i],i%3===0?.82:.64));
  cue(144.1,.52,(o,a)=>{
    o(0,.245,.081,193,78,5);o(.003,.28,.046,292,261);o(.013,.21,.03,496,459);
    a(0,.123,.074,1149,341,5,.0015);a(.005,.094,.039,3353,1568,7,.002);
    a(.047,.223,.022,606,237,5,.006);
  });
  function wake() {
    try {
      if(!ctx){
        const AC=window.AudioContext||window.webkitAudioContext;
        if(!AC)return;
        try{ctx=parent!==window&&parent.YunhuFilm?.ctx}catch{} // 遊戲的聲音已經開了，直接共用
        ctx=ctx||new AC();
      }
      if(ctx.state!=='running') ctx.resume()?.catch(()=>{});
      const s=ctx.createBufferSource();
      s.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
      s.connect(ctx.destination);s.start(0);
    }catch(_){} // The animation runs even when the platform denies audio.
  }
  function hush() {
    if(!bus)return;
    const old=bus;
    bus=null;
    old.gain.setTargetAtTime(0,ctx.currentTime,.008);
    setTimeout(()=>old.disconnect(),72);
  }
  // Build longer buffers between frames, before the sound cue.
  function warm(c) {
    c.pending=true;
    const run=()=>{
      c.pending=false;
      if(!c.buffer&&bus&&c.at>last&&c.at-last<5) render(c);
    };
    if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:780});
    else setTimeout(run,70);
  }
  function step(t,playing,audible) {
    const prev=last;
    last=t;
    if(!ctx||!playing||!audible||ctx.state!=='running'){hush();return}
    const jump=t-prev>.4||t<prev-.02;
    if(jump)hush();
    const starting=!bus;
    if(starting){
      bus=ctx.createGain();
      bus.gain.setValueAtTime(0,ctx.currentTime);
      bus.gain.linearRampToValueAtTime(.86,ctx.currentTime+.024);
      bus.connect(ctx.destination);
    }
    for(const c of cues){
      if(!c.buffer&&!c.pending&&c.len>.45&&c.at-t>0&&c.at-t<4)warm(c);
      if(t<c.at||t>=c.end)continue;
      if(starting ? (t-c.at>.07&&(jump||!c.tail)) : prev>=c.at) continue;
      const s=ctx.createBufferSource();s.buffer=render(c);
      s.connect(bus);s.start(0,t-c.at);
    }
  }
  window.foley={wake,step};
})();
