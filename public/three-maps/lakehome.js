/* 雲湖山口。回小鎮仍在出生點後方，和西山入口共用月洞門、石燈及望月流光。 */
(()=>{'use strict';
const L=window.Lake,H=window.LakeHook;if(!L||!H)return;
const T=THREE,X=L.ctx,AT=[-17,86],{hypot,abs}=Math;
let current=null,going=0,loading=null;
function gateMaker(){
  if(window.MZ_YUNHU_GATE?.returnGate)return Promise.resolve(window.MZ_YUNHU_GATE.returnGate);
  // 直接打開獨立雲湖測試頁時沒有經過小鎮，才需要補載。
  return loading||(loading=new Promise((ok,no)=>{
    const s=document.createElement('script');
    s.src='/v35/yunhu-gate.js?v=5';
    s.onload=()=>window.MZ_YUNHU_GATE?.returnGate?ok(window.MZ_YUNHU_GATE.returnGate):no(Error('月洞門版本未更新'));
    s.onerror=()=>no(Error('月洞門程式未載入'));
    document.head.append(s);
  }).catch(e=>{loading=null;throw e}));
}
function build(zone,scene){
  const [x,z]=AT,ground=(u,v)=>zone.ground(u,v,true);
  const root=new T.Group();root.name='回小鎮';scene.add(root);
  const lamps=[[x-2.25,z-2.25,1],[x+2.25,z-2.25,1]];
  const tr={x,z,y:ground(x,z),lamps,me:()=>({pos:{x:X.x,y:X.z}})};
  // 讓玩家和跟隨的小盞都能走到門檻，避開兩側實牆與兩盞石燈。
  function block(a,b){
    if(!tr.door||abs(a-x)>4.15||b<z-3||b>z+.55)return false;
    if(abs(a-x)>.64&&abs(b-z)<.51||b>z+.04&&b<z+.54)return true;
    return lamps.some(([u,v])=>hypot(a-u,b-v)<.49);
  }
  const entry={scene,root,tr,block,pending:false,retry:0};current=entry;
  zone.onLakeDispose?.(()=>{
    const i=zone.dyn?.indexOf(block);
    if(i>=0)zone.dyn.splice(i,1);
    if(current===entry)current=null;
  });
  return entry;
}
function mount(entry){
  const {root,tr}=entry,zone=X.zone;
  const live=()=>current===entry&&X.scene===entry.scene;
  entry.pending=true;
  gateMaker().then(make=>{
    if(live())return make(T,root,(a,b)=>zone.ground(a,b,true),tr,live);
  }).catch(err=>{
    if(!live())return;
    console.warn('雲湖回程門稍後重試',err);entry.retry=performance.now()+6000;
  }).finally(()=>{entry.pending=false});
}
const frame=H.frame;
H.frame=function(t,dt){
  frame.call(H,t,dt);
  if(!X.scene||window.LakeStory?.zone!=='cloudlake'){current=null;return}
  const entry=current?.scene===X.scene?current:build(X.zone,X.scene);
  // 跳任務會清空重建動態碰撞，門留在場景裡，只需補回同一個判定。
  const dyn=X.zone.dyn||(X.zone.dyn=[]);
  if(!dyn.includes(entry.block))dyn.push(entry.block);
  if(!entry.tr.door&&!entry.pending&&performance.now()>=entry.retry)mount(entry);
  // 在門前轉身時，鏡頭可能從牆後看向自己。只隱藏擋住視線的門，鏡頭距離不變。
  const cam=X.camera.position,[x,z]=AT;
  const behind=cam.z>z-.65&&cam.z>X.z&&X.z<=z+.1;
  const u=behind?Math.max(0,Math.min(1,(z-X.z)/(cam.z-X.z))):0;
  entry.root.visible=!behind||abs(X.x+(cam.x-X.x)*u-x)>4.5;
};
window.LakeHome={near:()=>!going&&window.LakeStory?.zone==='cloudlake'&&hypot(X.x-AT[0],X.z-AT[1])<2.3,go(){if(going)return;if(window.YUNHU_EMBED){YUNHU_EMBED.home();return}going=1;const c=document.createElement('div');c.style.cssText='position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:radial-gradient(120% 90% at 50% 32%,#4b7a78,#1d3c40 58%,#142724);color:#fbf3dc;font:600 19px/1.5 "Noto Serif TC","Songti TC",serif;letter-spacing:.12em;opacity:0;transition:opacity .5s';c.textContent='正在回小鎮…';document.body.append(c);requestAnimationFrame(()=>requestAnimationFrame(()=>c.style.opacity=1));setTimeout(()=>location.assign('/?from=yunhu'),560);addEventListener('pageshow',e=>{if(e.persisted){c.remove();going=0}},{once:true})}};
})();
