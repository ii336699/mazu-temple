/* 西山的霧（2027/1/2 主委「用雲霧遮起來不給傳過去」「拿到鹿角就開」）：擋在雲湖山徑上，任務〈西山有鬼〉撿到茶杯後往兩邊退開。
   只有畫面：能不能走、有沒有任務由 index.html 的 GHOST 決定。整組共用一張貼圖，走遠就不畫。 */
(()=>{
'use strict';
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const EDGE=-104; /* 走到這裡就是霧 */
function puff(T,seed){
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d');let k=seed;
  const r=()=>((k=(Math.imul(1664525,k)+1013904223)>>>0)/4294967296);
  for(let i=0;i<26;i++){
    const a=r()*Math.PI*2,d=Math.sqrt(r())*62,x=128+Math.cos(a)*d*1.16,y=134+Math.sin(a)*d*.72,R=34+r()*32;
    const q=g.createRadialGradient(x,y,0,x,y,R);
    q.addColorStop(0,'rgba(255,255,255,.27)');q.addColorStop(.55,'rgba(255,255,255,.11)');q.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=q;g.fillRect(0,0,256,256);
  }
  return new T.CanvasTexture(c);
}
window.YunhuMist=(T,scene,tr,ground,phone)=>{
  const root=new T.Group();root.name='西山・霧';
  Object.assign(root.userData,{mapKeep:1,mzRC:'g',noMerge:1,zoneKeep:1,noBuild:1,noPick:1});
  const tex=[puff(T,20270102),puff(T,771)],list=[],lamps=[];
  const still=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let seed=4711;const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function add(x,off,h,size,op){
    const m=new T.SpriteMaterial({map:tex[list.length%2],transparent:true,depthWrite:false,opacity:op,fog:false,toneMapped:false,rotation:(r()-.5)*.5});
    const s=new T.Sprite(m),z=tr.center(Math.max(-122,x))+off;
    s.scale.set(size*1.35,size,1);s.renderOrder=6;s.raycast=()=>{};s.userData.noMerge=1;
    list.push({s,x,z,h,op,side:off>=0?1:-1,late:smooth(EDGE-1,-121,x),p:r()*6.28});root.add(s);
  }
  /* 前面一道密的，後面一路疊到門口。手機少一半，每團大一點 */
  const step=phone?2.5:1.7;
  for(let o=-7;o<=7.01;o+=step){add(-106-r()*.8,o,1.0,4.9,.93);add(-107.4-r()*.8,o+.6,3.0,5.3,.88);}
  for(let i=0;i<(phone?8:18);i++)add(-109-r()*13,(r()-.5)*13,1.4+r()*3.2,phone?7.6:6.2,.8);
  const place=()=>{for(const o of list)o.y=ground(Math.max(-123,o.x),Math.max(tr.z-9,Math.min(tr.z+9,o.z)))+o.h;};
  const glow=document.createElement('canvas');glow.width=glow.height=64;
  {const g=glow.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,236,190,1)');q.addColorStop(.3,'rgba(255,176,84,.5)');q.addColorStop(1,'rgba(255,140,50,0)');g.fillStyle=q;g.fillRect(0,0,64,64);}
  const gt=new T.CanvasTexture(glow),pair=tr.center(-110.5);
  [[-110.5,pair-2.05,.83,.42],[-110.5,pair+2.05,.83,.5],[-118.8,-182.35,1,.68],[-119.7,-177.65,1,.76]].forEach(([x,z,k,at])=>{
    const s=new T.Sprite(new T.SpriteMaterial({map:gt,transparent:true,depthWrite:false,opacity:0,fog:false,blending:T.AdditiveBlending}));
    s.scale.setScalar(2.1*k);s.renderOrder=7;s.raycast=()=>{};s.userData.noMerge=1;lamps.push({s,x,z,k,at});root.add(s);
  });
  root.visible=false;scene.add(root);
  const col=new T.Color(),day=new T.Color(.93,.955,.97),dark=new T.Color(.25,.31,.42);
  let placed=0;
  /* gone：0＝滿滿的霧，1＝全散了。lit：石燈的光還剩多少 */
  function draw(now,gone,lit,night,x,z){
    const near=Math.hypot(x-tr.x,z-tr.z)<95;
    root.visible=near&&(gone<1||lit>.01);
    if(!root.visible)return;
    if(now-placed>4){placed=now;place();for(const l of lamps)l.y=ground(l.x,l.z)+1.02*l.k;}
    /* 天色跟著場景的霧色走，黃昏帶一點紅，晚上不會一片白 */
    col.copy(day);if(scene.fog?.color)col.lerp(scene.fog.color,.42);col.lerp(dark,Math.max(0,Math.min(1,night)));
    const t=still?0:now;
    for(const o of list){
      /* 靠外面的先退，門口的最後退 */
      const k=smooth(.06+.44*o.late,.52+.44*o.late,gone);
      o.s.visible=k<1;if(!o.s.visible)continue;
      o.s.position.set(o.x+.35*Math.sin(t*.17+o.p),o.y+.16*Math.sin(t*.23+o.p*2)+k*1.5,o.z+.5*Math.sin(t*.13+o.p*1.7)+o.side*k*6.5);
      o.s.material.opacity=o.op*(1-k);o.s.material.color.copy(col);
    }
    for(const l of lamps){
      const k=smooth(l.at,l.at+.16,gone)*lit;
      l.s.visible=k>.01;l.s.position.set(l.x,l.y,l.z);l.s.material.opacity=k*(.55+.35*night);
    }
  }
  return {root,draw};
};
window.YunhuMist.EDGE=EDGE;
})();
