'use strict';
// Use a separate material path for the eight shaped bursts. Keep the old
// velocity, colours and seed sequence, including on smaller phones.
module.exports = function sparks(js) {
  function edit(a,b) {
    if(js.split(a).length!==2) throw Error('NY27 picture anchor changed: '+a.slice(0,60));
    js=js.replace(a,()=>b);
  }
  edit('q:o.q??0,g:.5,s:4.6','q:o.q??12,g:.5,s:4.6');
  // Sample the centres of the little triangles between the existing sparks.
  // Test against the original mask, so even the thin whiskers stay sharp.
  edit('PIC.set(key,p); return p;',`if(["smile","flutter","heart","cat","star5","lotus","rabbit"].includes(key)){
    const fine=p.fine=[];
    fine.w=p.w; fine.h=p.h;
    let j=0;
    for(let y=step/2;y<H;y+=step*.866,j++){
      for(let x=j%2?step/2:step;x<W;x+=step){
        for(const v of [y-step*.866/3,y+step*.866/3]){
          if(v>=0 && v<H && d[((v|0)*W+(x|0))*4+3]>120) fine.push([x-(a+b)/2,(e+f)/2-v,0]);
        }
      }
    }
  }
  PIC.set(key,p); return p;`);
  edit('o.q==null?4:o.q); } }',`o.q==null?4:o.q); }
  if(o.q===12 && p.fine){
    const save=R;
    R=rng(seed^Math.round(t*1000));
    try { drawPic(t,p.fine,cx,cy,cz,h,{...o,q:13,full:true}); }
    finally { R=save; }
  }
}`);
  edit('uniform float uT,uAsp,','uniform float uOriginal27,uT,uAsp,');
  edit('const uni={uT:', 'const uni={uOriginal27:{get value(){return window.NYLight27?.original?1:0}},uT:');

  // Reuse the short-tail geometry. Swapping to the original in the preview
  // must work mid-flight, without rebuilding the show or consuming randoms.
  edit('float f=t/L, u=position.x, tr=a4.z,',`if(kd==13.){
    if(uOriginal27>.5){ gl_Position=vec4(2.,2.,2.,1.); return; }
    kd=12.;
  } else if(kd==12.&&uOriginal27>.5) kd=0.;
  float f=t/L, u=position.x, tr=kd==12.?.085:a4.z,`);
  edit('float w; if(kd==10.)',`float w;
  if(kd==12.){
    float seed=a4.w;
    float radius=clamp(.143/pow(h.w,.75),3.25*uPx,max(4.*uPx,.0145));
    w=radius*(.72+.46*seed)*mix(.82,1.,u)*(1.-.26*smoothstep(.67,1.,f));
    // A little scatter as the figure opens, then a gentle fall as it burns out.
    vec2 drift=vec2(sin(seed*141.),cos(seed*235.))*.29;
    drift.y-=smoothstep(.59,1.,f)*(.3+1.6*seed);
    h.xy+=drift*vec2(1./uAsp,1.)*min(radius,.013)*smoothstep(0.,.75,t)*h.w;
  } else if(kd==10.)`);
  edit('if(kd==1.) a*=',`if(kd==12.){
    float pulse=.5+.5*sin(t*(6.+sd*5.)+sd*57.);
    float glint=pow(pulse,8.);
    a*=.58+.35*pulse+.54*glint;
    c=mix(c,vec3(1.),.32*glint);
  } else if(kd==1.) a*=`);

  // White-hot pin, coloured falloff and a soft, receding tail. The pixel
  // floor prevents a subpixel spark from blinking out on low-res displays.
  edit('bool pic=(vK>3.5',`if(vK>11.5){
    float r2=d*d, pin=exp(-r2*min(20.,1.25/(vE*vE)));
    float light=pin+.45*exp(-r2*6.)+.12*exp(-r2*3.);
    vec3 hue=vC/max(.001,max(vC.r,max(vC.g,vC.b)));
    float flicker=vA*uGain*mix(.65,1.,vU*vU);
    gl_FragColor=vec4(mix(hue,vec3(1.),.54*pin),min(1.,flicker*light));
    return;
  }
  bool pic=(vK>3.5`);
  return js;
};
