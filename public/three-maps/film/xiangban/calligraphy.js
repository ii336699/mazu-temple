/* 相伴　雲湖 — hand-traced brush trajectories. No fonts or network required.
 * inscribe(ctx, x, y, w, h, progress) uses the largest centered 39:50 box.
 * Every knot gives location, brush span, tip angle, and optional dryness. */
(() => {
  'use strict';
  const W=390, H=500, K=2, PI=Math.PI;
  const strokes=[];
  let clock=0, ox=0, oy=0, scl=1, pace=1;
  function hand(x,y,size=1,speed=1){ ox=x;oy=y;scl=size;pace=speed }
  function s(span, ...list) {
    const points=list.map(([x,y,d,a,f=0]) => [x*scl+ox,y*scl+oy,d*scl,a,f]);
    const start=clock, end=start+span*pace;
    strokes.push({points,start,end});
    clock=end+Math.min(2,span*.22)*pace;
  }
  // 木
  hand(126,12);
  s(9, [9,80,.4,35],[17,83,14,46],[40,77,13,65],[77,63,11,78],[93,58,17,49],[103,60,5,60],[88,66,.6,75]);
  s(17, [61,8,.6,27],[71,10,12,29],[80,20,22,29],[78,35,19,11],[72,77,16,-3,.18],[68,123,15,2,.34],[64,171,20,9,.13],[61,194,23,21],[56,206,14,38],[52,208,7,43],[43,188,.4,72,.8]);
  s(11, [64,77,2,15],[60,88,15,27],[52,106,20,30,.08],[34,132,16,32,.58],[12,152,8,44,.64],[-7,163,.5,22,.93]);
  s(6, [65,99,1,93],[78,102,10,117],[89,109,23,114],[94,119,15,107],[86,122,2,58]);
  // 目
  s(10, [100,53,1,22],[109,61,15,29],[112,81,18,7,.16],[115,123,14,2,.33],[119,158,15,3,.39],[120,175,11,22],[117,182,1,29]);
  s(20, [106,63,2,50],[137,57,13,71],[170,45,12,64,.21],[188,38,19,35],[198,46,25,41],[200,57,24,22],[195,80,18,14,.07],[190,125,19,9,.42],[185,157,23,11,.12],[179,179,21,22],[171,189,13,35],[162,181,10,20],[151,165,.4,41,.52]);
  s(6, [112,97,.6,25],[133,91,9,68],[148,84,14,63],[167,83,7,70],[155,88,.2,63]);
  s(6, [112,128,.5,32],[137,121,11,69],[152,114,13,60,.16],[168,114,9,60],[156,120,1,59]);
  s(7, [113,163,1,34],[135,158,11,72,.15],[161,149,14,67],[178,150,11,60],[171,156,.5,50]);
  clock+=8;
  const firstEnd=clock;
  // 亻
  hand(112,227);
  s(14, [77,18,.6,33],[86,25,17,32],[87,38,23,30],[69,69,19,33,.13],[40,104,16,40,.45],[10,129,8,49,.71],[-8,139,.4,49,.9]);
  s(13, [59,77,.3,27],[67,92,14,23],[68,109,17,3,.12],[63,148,15,3,.35],[57,188,21,4,.34],[54,206,18,18],[50,214,11,26],[45,204,1,34]);
  // 半
  s(6,[100,47,.4,20],[108,50,14,-27],[117,58,20,-24],[121,69,15,-34],[117,76,6,11],[103,70,.4,90,.6]);
  s(9,[202,19,.5,20],[212,25,19,17],[210,35,20,35],[194,49,13,45,.19],[174,62,8,55,.47],[158,70,.5,52,.85]);
  s(10,[91,99,.5,49],[107,101,13,55],[141,94,11,70,.18],[174,85,12,59,.27],[191,79,19,39],[202,82,8,56],[181,89,.6,74,.43]);
  s(13,[69,150,.4,39],[83,156,15,49],[112,144,15,69,.31],[168,129,14,67,.48],[212,122,19,62,.18],[231,122,22,42],[248,129,10,46],[230,135,1,83,.85]);
  s(20,[130,5,.4,18],[142,7,15,28],[156,16,26,26],[157,34,22,8],[156,75,18,5,.12],[153,130,18,1,.18],[151,178,17,4,.17],[148,224,12,4,.5],[145,244,6,10,.66],[142,255,.3,8,.86]);
  clock+=8;
  const secondEnd=clock;
  // 雲
  hand(27,239,.81,.56);
  s(4,[22,8,1,40],[33,9,6,59],[55,4,5,69],[65,3,8,48],[69,6,.5,30]);
  s(3,[13,23,.3,33],[12,30,7,16],[7,39,5,38],[4,42,.5,30]);
  s(5,[13,27,.4,54],[43,20,5,72],[69,16,6,75],[76,14,8,29],[81,19,10,48],[70,28,.4,39]);
  s(4,[37,19,1,12],[43,24,8,18],[42,44,6,2],[40,50,1,11]);
  s(2,[23,32,.2,32],[28,34,6,68],[34,32,.3,58]);
  s(2,[18,43,.2,42],[23,45,6,63],[34,41,.4,55]);
  s(2,[49,29,.3,33],[57,26,5,61],[63,27,1,47]);
  s(2,[49,39,.3,38],[59,36,6,65],[65,37,.4,61]);
  s(3,[19,56,.4,47],[31,56,5,53],[54,50,5,70],[63,49,6,48],[66,51,.3,49]);
  s(4,[8,70,.3,39],[16,72,6,48],[33,68,5,69],[65,62,5,72],[77,61,8,53],[84,65,.4,44]);
  s(6,[36,66,1,15],[37,71,7,29],[26,84,6,35],[22,90,7,52],[40,86,5,64,.3],[64,79,.4,70]);
  s(3,[51,74,.4,83],[62,78,6,111],[69,85,8,110],[70,89,.3,84]);
  clock+=2.8;
  // 湖
  hand(23,325,.82,.56);
  s(2,[11,15,.2,27],[18,18,7,-22],[21,24,5,-18],[19,26,.4,4]);
  s(2,[4,40,.2,62],[11,42,8,64],[17,45,.3,62]);
  s(5,[5,70,.3,32],[12,77,9,37],[17,70,6,21],[27,46,1,25]);
  s(3,[24,36,.3,43],[31,36,6,59],[46,30,5,66],[55,28,7,42],[57,30,.3,52]);
  s(4,[39,9,.3,20],[45,14,9,22],[43,26,6,4],[38,55,.5,13]);
  s(3,[25,55,.3,18],[29,61,7,15],[32,76,6,2],[32,80,.5,4]);
  s(4,[29,58,.3,43],[45,51,6,52],[51,54,8,39],[46,69,4,24],[43,71,.3,18]);
  s(2,[31,74,.3,50],[42,71,6,66],[47,71,.3,52]);
  s(7,[59,18,.3,29],[64,22,7,24],[63,44,6,4],[58,69,6,17],[48,84,4,38],[36,93,.2,49]);
  s(8,[61,21,.3,43],[77,14,6,60],[84,13,8,32],[86,19,10,19],[82,46,7,5],[81,78,8,0],[78,90,8,30],[71,88,5,35],[64,80,.3,42]);
  s(2,[62,41,.4,36],[71,37,6,65],[77,37,.4,53]);
  s(2,[60,57,.3,46],[71,53,6,71],[77,54,.4,50]);
  const total=clock/.906;
  let seed=47831;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const cubic=(v0,v1,v2,v3,t)=>v1+t*.5*((v2-v0)+t*((2*v0-5*v1+4*v2-v3)+t*(3*(v1-v2)+v3-v0)));
  function prepare(stroke){
    const knots=stroke.points, pts=[];
    let len=0;
    for(let k=0;k<knots.length-1;k++){
      const p=knots[k],q=knots[k+1],a=knots[k-1]||p,b=knots[k+2]||q;
      const n=Math.ceil(.81*Math.hypot(p[0]-q[0],p[1]-q[1],.5*(p[2]-q[2])));
      for(let i=0;i<=n;i++){
        if(i===0&&k>0) continue;
        let [x,y,w,r,dry]=p.map((v,j)=>cubic(a[j],v,q[j],b[j],i/n));
        if(pts.length){
          const prev=pts[pts.length-1];
          len+=Math.hypot(x-prev.x,y-prev.y)+Math.abs(w-prev.w)*.38;
        }
        const angle=r*PI/180;w=Math.max(.25,w);
        pts.push({x,y,w,u:w*Math.cos(angle),v:w*Math.sin(angle),dry,len});
      }
    }
    stroke.pts=pts;stroke.len=len;
    const threads=Math.ceil(Math.max(...knots.map(v=>v[2]))*.94);
    const strands=[];
    for(let j=0;j<=threads;j++){
      const t=j/threads-.5, edge=Math.abs(t)*2;
      const ink=rand(), err=rand()-.5;
      let noise=0,bristle=rand();
      const width=(1.4+rand()*1.10)/threads;
      const segments=[];
      const strength=Math.min(1,1.29-edge**4*.69+err*.54);
      for(let i=0;i<pts.length;i++){
        const p=pts[i];
        noise=noise*.81+(rand()-.5)*.012;
        bristle=bristle*.945+rand()*.055;
        const slip=(Math.sin(p.len*.075+3*err)*.016+noise+err*.014)*(1+edge**3);
        const band=t+slip;
        const wet=Math.min(1,Math.max(0,(ink-p.dry*.94-(bristle-.5)*1.6)*3.6+.68));
        const a=band-width*.5*strength*wet;
        const b=band+width*.5*strength*wet;
        segments.push([p.x+p.u*a,p.y+p.v*a,p.x+p.u*b,p.y+p.v*b]);
      }
      let shade=Math.round(14+rand()*17);
      strands.push({segments,color:'rgba('+shade+','+(shade+3)+','+(shade+1)+','+(strength*(.84+rand()*.15))+')'});
    }
    stroke.strands=strands;
  }
  function paint(c,s,t) {
    if(!s.strands)prepare(s);
    let end=s.pts.length-1;
    const d=s.len*(.5-.5*Math.cos(Math.min(1,Math.max(0,t))*PI));
    if(t<1)while(end>0&&s.pts[end].len>d)end--;
    if(!end)return;
    
    const z=s.pts;
    c.fillStyle='rgba(23,27,25,.79)';
    const offset=p=>(.425-.38*p.dry);
    c.beginPath();
    for(let j=0;j<=end;j++){const p=z[j];c.lineTo(p.x-p.u*offset(p),p.y-p.v*offset(p))}
    for(let j=end;j>=0;j--){const p=z[j];c.lineTo(p.x+p.u*offset(p),p.y+p.v*offset(p))}
    c.closePath();c.fill();
    for(const {segments:p,color} of s.strands){
      c.beginPath();
      c.moveTo(p[0][0],p[0][1]);
      for(let i=1;i<=end;i++) c.lineTo(p[i][0],p[i][1]);
      for(let i=end;i>=0;i--) c.lineTo(p[i][2],p[i][3]);
      c.closePath();
      c.fillStyle=color;c.fill();
    }
  }
  let ink,pen,seal,finish=0;
  function surface(w,h){
    const el=typeof document!=='undefined'?document.createElement('canvas'):new OffscreenCanvas(w,h);
    el.width=w;el.height=h;return el;
  }
  function stamp(){
    const box=surface(48*K,48*K),c=box.getContext('2d');
    c.scale(K,K);
    c.fillStyle='#aa3021';
    c.beginPath();c.moveTo(2,1.5);c.lineTo(44,1);c.quadraticCurveTo(47,1,47,4);c.lineTo(46.5,45);c.quadraticCurveTo(45,47,43,47);c.lineTo(2,46.5);c.closePath();c.fill();
    c.globalCompositeOperation='destination-out';
    c.strokeStyle='black'; c.lineWidth=1.45;c.strokeRect(4.7,4.8,38.2,38.5);
    c.lineWidth=2.85; c.lineCap='round';c.lineJoin='round';
    // Cloud over water. Carved channels cut the vermilion ground.
    c.beginPath();c.moveTo(10,24);c.bezierCurveTo(6,15,17,10,20,17);
    c.bezierCurveTo(19,4,36,9,32,18);c.bezierCurveTo(40,14,41,25,34,25);
    c.lineTo(19,25);c.bezierCurveTo(14,25,15,19,19,20);c.lineTo(27,20);c.stroke();
    for(let i=0;i<2;i++){
      let y=31+i*6;c.beginPath();c.moveTo(10,y);c.bezierCurveTo(18,y-5,29,y+5,38,y-1);c.stroke();
    }
    for(let i=0;i<760;i++){
      c.globalAlpha=.25+rand()*.7;
      c.fillRect(rand()*48,rand()*48,rand()*1.45,rand()*1.2);
    }
    return box;
  }
  function inscribe(ctx,x,y,w,h,progress){
    if(!(progress>0)||!(w>0&&h>0))return;
    const scale=Math.min(w/W,h/H), now=Math.min(1,progress)*total;
    if(!ink){
      ink=surface(K*W,K*H);pen=ink.getContext('2d');pen.scale(K,K);seal=stamp();
    }
    if(finish>0&&now<strokes[finish-1].end){
      pen.clearRect(0,0,W,H);finish=0;
    }
    while(finish<strokes.length&&now>=strokes[finish].end)paint(pen,strokes[finish++],1);
    ctx.save();
    ctx.translate(x+(w-W*scale)/2,y+(h-H*scale)/2);
    ctx.scale(scale,scale);
    ctx.drawImage(ink,0,0,W,H);
    const active=strokes[finish];
    if(active&&now>active.start)paint(ctx,active,(now-active.start)/(active.end-active.start));
    if(progress>.94){
      const at=Math.min(1,(progress-.94)/.024);
      ctx.globalAlpha*=at;
      ctx.translate(61,444);
      const bounce=1+.22*(1-at)-Math.sin(PI*Math.min(1,(progress-.94)/.055))*.03;
      ctx.scale(bounce,bounce);ctx.rotate(-.042);
      ctx.drawImage(seal,-24,-24,48,48);
    }
    ctx.restore();
  }
  inscribe.timing=[firstEnd/total,secondEnd/total,.906,.94,.964];
  window.inscribe=inscribe;
})();
