/* 竹林合唱。角色與點擊位置不動，只在原本的骨架、表情與衣袖上編舞。
   lake.js 先更新人物，再由鏡頭的 tick 交給這裡最後定姿。 */
(()=>{
'use strict';
const {sin,cos,PI,min,max,abs,sqrt}=Math,TAU=2*PI;
const lock=t=>Math.tanh(3.3*sin(PI*t));
const arc=v=>v<=0||v>=1?0:4*v*(1-v);
window.LakeDance=(N,T)=>{
 const V=T.Vector3,axis=new V(),elbow=new V(),dir=new V(),tip=new V();
 const quiet=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const dancers=N.map(n=>({G:n.G,body:null,lead:0,glance:0,lastHit:-10,previousHit:-10}));
 let closed=false,prev=null,lastStrength=0;
 function bind(d,body){
  const u=body?.userData,b=u?.skin,c=u?.costume;
  if(!b||!c?.prop||!c.arms||!u.face)return false;
  d.body=body;d.u=u;
  const joints=[body,b.hips,b.chest,b.head,b.legL,b.legR,c.prop];
  const rest=joints.map(o=>[o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);
  const mood=u.face.v.clone(),solve=c.solve;
  // 一幀只重建一次袖筒。中途離場也會把原人物的握物姿勢還回去。
  const pause=(u,dG,t,dt)=>{
   // 暫停或等候重試時，讓原本的待機動作接手。
   if(!d.dancing)solve(u,dG,t,dt);
   d.dancing=false;
  };
  c.solve=pause;
  d.end=()=>{
   if(c.solve!==pause)return;
   c.solve=solve;
   for(const [o,p,q,s] of rest){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s)}
   u.face.v.copy(mood);
   solve(u,d.G.userData,performance.now()/1000,0);
  };
  return true;
 }
 // 從手裡的道具反推手肘。肘尖自然向身外、往下，手臂舉高時手肘仍留在掌心下方。
 function sleeve(a,h,prop,kind,swing,high,reach){
  const {s,palm,shoulder}=a,grip=s<0;
  if(grip){
   palm.copy(prop.position);
   if(kind==='plum')axis.set(-.87,.49,0).normalize();else axis.set(0,1,0);
   axis.applyQuaternion(prop.quaternion);
  }else{
   palm.set(s*swing,high,reach).multiplyScalar(h);
  }
  dir.subVectors(palm,shoulder);
  const span=max(.001,dir.length());dir.multiplyScalar(1/span);
  const bend=sqrt(max(.0012*h*h,.174*.174*h*h-span*span*.25));
  tip.set(s*.95,-1,-.28).addScaledVector(dir,-tip.dot(dir)).normalize();
  elbow.copy(shoulder).lerp(palm,.49).addScaledVector(tip,bend);
  a.draw(shoulder,elbow,palm,grip?axis:null,grip);
 }
 function pose(d,j,beat,i,hit,dt){
  const body=d.G.userData.body;
  if(body!==d.body){d.end?.();d.end=null;d.body=null;if(!bind(d,body))return}
  if(!d.body)return;
  const u=d.u,b=u.skin,prop=u.costume.prop,h=u.h;
  d.dancing=true;
  const solo=i===j||i===4;
  d.lead+=((solo?1:0)-d.lead)*min(1,dt*7);
  if(hit){
   d.previousHit=d.lastHit;
   d.lastHit=beat+(solo?0:.09*abs(i-j));
  }
  // 快速連按保留上一次跳躍的落地弧線。
  const age=beat-d.lastHit,prior=beat-d.previousHit;
  const echo=max(arc(age/.64),arc(prior/.64)),pop=max(arc((age-.11)/.49),arc((prior-.11)/.49));
  const lead=d.lead,gain=quiet?.30:1;
  const wave=sin(PI*(beat-.14)),bob=cos(TAU*beat),kick=sin(TAU*beat);
  const swing=sin(PI*(beat-.13*j)),punch=max(0,bob),high=lead*(.52+.48*punch);
  const cue=lead*.72+echo*.28;
  const glance=i>=0&&i<4?max(-.4,min(.4,(i-j)*.22)):0;
  d.glance+=(glance-d.glance)*min(1,dt*4.5);
  // 每八拍由梅到菊傳一個跳步；接對時旁邊的人依次彈起來。
  const relay=arc(((beat+8-j*.30)%8-5.98)/.68);
  // 每十六拍大家突然一起歪頭、甩大袖搶高音。
  const chorus=arc(((beat+16)%16-14.92)/1.05);
  let roll=.108*wave,lean=.042*bob,yaw=.12*swing,chin=-.06*bob,tilt=-.105*swing,turn=.07*kick;
  let hop=.078*relay+pop*(.055+.075*lead),kickLeg=.28*relay+.45*pop;
  let x=0,y=0,z=0,rx=0,ry=0,rz=0;
  let hand=.18,up=.43,front=.19,closedEyes=echo>.83&&solo;
  switch(j){
   case 0:{
    // 梅花仙昂首打拍，花枝往下一揮，另一隻手偏要往上指。
    const chop=sin(TAU*beat+.46);
    yaw+=.26*swing;chin-=.075+.17*high;lean+=.105*chop;tilt-=.17*cue*wave;
    x=-.088+.046*wave;y=.405+.084*chop+.036*lead;z=.227;
    rx=.14+.38*chop;ry=-.16;rz=-.30+.55*wave;
    hand=.19+.024*swing;up=.48-.125*chop+.078*cue;front=.162+.045*bob;
    break
   }
   case 1:{
    // 蘭花仙甩團扇，舉袖掩笑，又立刻把袖子打開。
    const flutter=sin(2*TAU*beat+.7),peek=(.5+.5*sin(PI*beat+.9))**2*(1-.65*lead);
    roll+=.075*swing;tilt+=.23*wave;turn+=.20*flutter*(.3+.7*lead);
    lean+=.045*flutter;chin+=.12*peek-.18*high;
    x=-.112+.024*peek;y=.432+.049*peek+.022*flutter;z=.238;
    rx=.19+.23*flutter;ry=.12+.34*flutter;rz=.11+.64*(1-peek)-.40*peek;
    hand=.202-.074*peek;up=.393+.196*peek;front=.16+.049*peek;
    closedEyes=closedEyes||peek>.88;
    break
   }
   case 2:{
    // 竹仙板著臉跳機械舞，肩、手腕、頭依序轉向，摺扇橫著切拍。
    const snap=lock(beat),lag=lock(beat-.19);
    yaw=.31*snap;turn=-.35*lag;chin=.14*lock(2*beat-.2)-.14*lead;
    tilt=-.15*lag;lean=.06+.085*lock(2*beat);roll=.10*snap;
    x=-.082+.028*snap;y=.386+.068*lag;z=.255;
    rx=.14;ry=.12*lag;rz=.11+.65*lock(beat-.08);
    hand=.204+.036*snap;up=.49-.13*lag;front=.172+.025*snap;
    kickLeg+=.23*max(0,lock(2*beat));closedEyes=echo>.85;
    break
   }
   default:{
    // 菊花仙把花束當麥克風，先縮一下，再蹦起來飆高音。
    const spring=arc(((beat+.94)%1)/.65),belt=max(high,pop);
    hop=max(hop,(.062+.13*lead)*spring);kickLeg+=.51*spring;
    roll+=.06*wave;lean-=.14*belt;chin-=.22*belt;tilt+=.13*kick;
    x=-.055+.035*swing;y=.414+.083*belt;z=.21+.038*belt;
    rx=.12-.16*belt;ry=-.06;rz=-.18+.27*swing;
    hand=.224+.036*swing;up=.386+.162*spring+.133*belt;front=.157;
    closedEyes=closedEyes||belt>.79;
   }
  }
  const side=Math.tanh(swing*2.5);
  if(chorus>0){
   up+=(.686-up)*chorus;front+=(.148-front)*chorus;hand+=((j===1?.16:.21)-hand)*chorus;
   chin-=.18*chorus;tilt+=(.36-tilt)*chorus;
   closedEyes=closedEyes||chorus>.6;
  }
  body.position.set(0,hop*gain,0);
  b.hips.rotation.set(0,-.10*wave*gain,.026*wave*gain);
  b.chest.rotation.set((lean-.09*echo)*gain,(yaw+.12*d.glance)*gain,roll*gain);
  b.chest.scale.y=1+gain*(.041*kick+.046*pop-.045*max(0,-bob));
  b.head.rotation.set((chin-.08*echo)*gain,d.glance+(turn-yaw*.47)*gain,tilt*gain);
  b.legL.rotation.x=gain*(.15*wave+(-.115-.535*side)*kickLeg);
  b.legR.rotation.x=gain*(-.15*wave+(-.115+.535*side)*kickLeg);
  prop.position.set(-.12+(x+.12)*gain,.39+(y-.39)*gain,z).multiplyScalar(h);
  prop.rotation.set(rx*gain,ry*gain,rz*gain);
  const arms=u.costume.arms;
  for(const a of arms)sleeve(a,h,prop,u.kind,.18+(hand-.18)*gain,.43+(up-.43)*gain,front);
  // 沿用角色的臉部圖集。高音閉眼張口、接唱時偷笑，竹仙平常維持嚴肅。
  const face=u.face,open=solo||echo>.58||relay>.73||chorus>.24;
  const mouth=open?(chorus>.49||echo>.32||high>.78||bob>.23?4:kick>0?2:3):j===2?0:5;
  const eyes=(j!==2||echo>.5?4:0)+(closedEyes?3:face.age>0?face.v.x%4:0);
  face.v.set(eyes,mouth,mouth===4?3.5:mouth===3?1.6:0);
 }
 return {
  frame(beat,i,strength=0){
   if(closed||!Number.isFinite(beat))return;
   const dt=prev===null?.12:min(.35,max(0,beat-prev));
   const hit=strength>.55&&strength>lastStrength+.12;
   if(prev!==null&&beat<prev)for(const d of dancers)d.previousHit=d.lastHit=-10;
   for(let j=0;j<dancers.length;j++)pose(dancers[j],j,beat,i,hit,dt);
   prev=beat;lastStrength=strength;
  },
  close(){
   if(closed)return;
   closed=true;
   for(const d of dancers)d.end?.();
  }
 };
};
})();
