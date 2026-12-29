/* 回小鎮的傳送點（主委 12/29 22:15「雲湖為什麼沒有回小鎮的傳送點」）。
   在剛進來的地方，轉身往回走 4 公尺：路上有一圈淡金色的光，走進去就有「回小鎮」的按鈕。
   網址跟「換地圖 → 回西山」同一個，小鎮那邊由 wild/link.js 的 arrivePass 放到西山月洞門前。 */
(()=>{'use strict';
const L=window.Lake,H=window.LakeHook;if(!L||!H)return;
const T=THREE,X=L.ctx,AT=[-17,86],{sin,cos,PI,hypot}=Math;let ring=null,scene=null,going=0;
const paint=(w,f)=>{const c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'),w);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t};
function build(){const g=new T.Group();g.name='回小鎮';const disc=paint(256,(x,w)=>{const r=w/2,k=x.createRadialGradient(r,r,0,r,r,r);k.addColorStop(0,'rgba(255,226,160,.05)');k.addColorStop(.62,'rgba(255,214,130,.09)');k.addColorStop(.80,'rgba(255,232,176,.62)');k.addColorStop(.86,'rgba(255,222,150,.20)');k.addColorStop(1,'rgba(255,214,130,0)');x.fillStyle=k;x.fillRect(0,0,w,w)}),
  beam=paint(128,(x,w)=>{const k=x.createLinearGradient(0,w,0,0);k.addColorStop(0,'rgba(255,226,160,.55)');k.addColorStop(1,'rgba(255,226,160,0)');x.fillStyle=k;x.fillRect(0,0,w,w)});
 const M=(map,o)=>new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,opacity:o,blending:T.AdditiveBlending,side:T.DoubleSide});
 /* 地面不平，圓盤照著地形貼 */const d=new T.PlaneGeometry(3.4,3.4,14,14);d.rotateX(-PI/2);const p=d.attributes.position,y0=X.zone.ground(...AT);for(let i=0;i<p.count;i++)p.setY(i,X.zone.ground(AT[0]+p.getX(i),AT[1]+p.getZ(i))-y0+.05);
 const a=new T.Mesh(d,M(disc,.5)),b=new T.Mesh(new T.CylinderGeometry(1.32,1.32,1.5,40,1,true),M(beam,.2));b.position.y=.78;a.renderOrder=b.renderOrder=3;g.add(a,b);g.position.set(AT[0],y0,AT[1]);g.userData={a,b};return g}
const f0=H.frame;H.frame=function(t,dt){f0.call(H,t,dt);if(X.scene!==scene){scene=X.scene;ring=null}if(!scene||window.LakeStory?.zone!=='cloudlake')return;if(!ring){ring=build();scene.add(ring)}const n=performance.now()/1000,{a,b}=ring.userData;a.material.opacity=.50+.12*sin(n*1.7);b.material.opacity=.17+.06*sin(n*1.7+.8)};
/* 走進光圈才有按鈕（lake.js 每一格來問） */
window.LakeHome={near:()=>!going&&window.LakeStory?.zone==='cloudlake'&&hypot(X.x-AT[0],X.z-AT[1])<2.3,go(){if(going)return;if(window.YUNHU_EMBED){YUNHU_EMBED.home();return}going=1;const c=document.createElement('div');c.style.cssText='position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:radial-gradient(120% 90% at 50% 32%,#4b7a78,#1d3c40 58%,#142724);color:#fbf3dc;font:600 19px/1.5 "Noto Serif TC","Songti TC",serif;letter-spacing:.12em;opacity:0;transition:opacity .5s';c.textContent='正在回小鎮…';document.body.append(c);requestAnimationFrame(()=>requestAnimationFrame(()=>c.style.opacity=1));setTimeout(()=>location.assign('/?from=yunhu'),560);addEventListener('pageshow',e=>{if(e.persisted){c.remove();going=0}},{once:true})}};
})();
