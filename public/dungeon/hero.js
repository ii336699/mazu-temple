/* 沙漠地下城：主角的動作。人是主遊戲給的（玩家自己的樣子），這裡只管怎麼擺 */
(function(){
'use strict';
const DG=window.DG, U=DG.U, V=DG.V, FX=DG.FX, PI=Math.PI, S=Math.sin, C=Math.cos; const hr=DG.HERO={fig:null,wp:null,wk:''};
hr.make=()=>{ hr.free(); const T=DG.T; hr.fig=(DG.host&&DG.host.hero&&DG.host.hero())||V.doll({sk:'#f0c8a0',ro:'#4a6fb0',tr:'#ffd45a',hd:'x',hc:'#b5382c',hair:'#2a1a14'}); hr.out=new T.Group(); hr.inn=new T.Group(); hr.out.add(hr.inn); hr.inn.add(hr.fig.root); hr.fig.root.position.set(0,-.62,0); hr.inn.position.y=.62; hr.sh=V.shadow(.62); hr.gl=new T.Sprite(V.glowMat('#8fe0ff',0)); hr.gl.scale.set(2.5,2.9,1); hr.gl.position.y=.05; hr.inn.add(hr.gl); hr.fig.pose=hr.pose; hr.wk=''; };
hr.free=()=>{ if(hr.wp){ for(const w of hr.wp) V.free(w); hr.wp=null; } if(hr.fig){ if(hr.fig.own) V.free(hr.fig.root); else if(DG.host&&DG.host.heroFree) DG.host.heroFree(hr.fig); hr.fig=null; } if(hr.gl){ hr.gl.material.dispose(); hr.gl=null; } if(hr.out&&hr.out.parent) hr.out.parent.remove(hr.out); if(hr.sh&&hr.sh.parent) hr.sh.parent.remove(hr.sh); if(hr.cub){ V.free(hr.cub.g); hr.cub=null; } };
const WS={incense:.85,talis:1.05,gourd:1.05,flag:.85,vase:1.15,wheel:1.1,compass:1.15,brush:1};
hr.weapon=(k,lv)=>{ const key=k+lv; if(hr.wk===key||!hr.fig) return; hr.wk=key; if(hr.wp) for(const w of hr.wp) V.free(w); const g=new DG.T.Group(), m=V.weapon(k,lv); g.add(m); g.userData.m=m; g.scale.setScalar(WS[k]/(hr.fig.scale||1)); hr.fig.parts.hands[0].add(g); hr.wp=[g]; };
/* 每一格的姿勢：先算目標，再慢慢靠過去，動作才會順 */
const cur={}; const to=(o,k,v,f)=>{ const id=k; const a=cur[id]; const n=a==null?v:a+(v-a)*f; cur[id]=n; return n; };
hr.pose=(av,dt)=>{ const H=DG.H, P=DG.P, p=(av.parts||hr.fig.parts); if(!H||!P) return; const t=H.t, k=P.w, A=H.act, mv=H.mv, w=t*12.5; const q={tx:0,ty:0,tz:0,a0x:-.5,a0z:-.12,a1x:0,a1z:.12,hx:0,wx:.35,hop:0}; let f=1-Math.exp(-22*dt), sy=0, l0=S(w)*.95*mv, l1=-S(w)*.95*mv;
  /* 走路：邊走邊射的時候，腳照著走的方向、上半身對著怪物 */ q.hop=Math.abs(S(w))*.045*mv+S(t*2.4)*.006; q.tx=.1*mv; q.a1x=S(w)*.7*mv; q.tz=S(w)*.05*mv; q.hx=-.08*mv+S(t*2.4)*.02;
  const aim=H.tg&&DG.W.on&&!H.tg.dead||DG.campShoot&&H.tg, up=k==='vase'?.15:0;
  if(aim){ q.a0x=-1.5+H.rec*.42; q.wx=up?1.4:1.45-H.rec*.5; q.a0z=-.08; q.a1x=-.35+S(w)*.3*mv-H.rec*.3; q.a1z=.3; q.ty=-.12*H.rec; f=1-Math.exp(-34*dt); } else { q.a0x=-.55-S(w)*.3*mv; q.wx=up?.5:.15; }
  if(A&&A.k==='ult'){ const g=A.t/A.l; q.a0x=q.a1x=-2.95; q.a0z=-.3; q.a1z=.3; q.wx=1.5; q.hop=.75*S(U.sat(g)*PI); q.hx=-.35; }
  if(H.hurtT>0&&!A){ q.tx=-.3; q.a1z=.6; }
  for(const n in q) q[n]=to(0,n,q[n],f);
  if(p.legs){ const d=H.fdir!=null&&aim?U.dang(H.ang,H.fdir):0, c=C(d), s=S(d); p.legs[0].rotation.set(l0*c,0,l0*s*.6); p.legs[1].rotation.set(l1*c,0,l1*s*.6); } if(p.torso) p.torso.rotation.set(q.tx,q.ty,q.tz); if(p.arms){ p.arms[0].rotation.set(q.a0x,0,q.a0z); p.arms[1].rotation.set(q.a1x,0,q.a1z); } if(p.head){ p.head.rotation.x=q.hx-q.tx*.7; p.head.rotation.y=-q.ty*.75; p.head.rotation.z=0; } if(hr.wp) hr.wp.forEach(x=>{ x.rotation.set(q.wx,0,0); });
  hr.sy=sy; hr.hop=q.hop; };
hr.draw=dt=>{ const H=DG.H, P=DG.P, F=hr.fig; if(!H||!F) return; const k=P.w; hr.weapon(k,P.wlv|0); if(F.update) F.update(dt,H); F.root.position.set(0,-.62,0); F.root.rotation.set(0,0,0); hr.out.position.set(H.x,hr.hop||0,H.z); hr.out.rotation.y=H.ang+(hr.sy||0); hr.inn.rotation.x=0; hr.inn.position.y=.62; hr.sh.position.set(H.x,.03,H.z); hr.sh.visible=!DG.campMode||true; let sc=1;
  if(H.dash>0){ const g=1-H.dash/.21; hr.inn.rotation.x=g*PI*2; hr.inn.position.y=.5; sc=.92; if((hr.gh=(hr.gh||0)-dt)<=0){ hr.gh=.035; FX.glow(H.x,.6,H.z,1.7,'#ffe2a8',.2); } }
  if(H.dead){ const g=U.sm(0,1.2,H.deadT); hr.inn.rotation.x=-1.35*U.sm(0,.35,H.deadT); hr.inn.position.y=.62-.32*g-1*U.sm(.7,1.6,H.deadT); if(H.deadT>.5&&Math.random()<dt*50) FX.burst(H.x,.1,H.z,1,'#e8c48a',{sp:1.6,up:2.4,r:1,s:.26}); } hr.inn.scale.setScalar(sc);
  const g=H.sh>0?.34:H.inv>.3&&!H.hurtT?.16:0; const m=hr.gl.material; m.opacity=U.lerp(m.opacity,g,.15); 
  /* 小虎 */
  if(H.cubOn){ if(!hr.cub) hr.cub=V.cub(); const c=hr.cub; if(c.g.parent!==DG.W.g){ DG.W.g.add(c.g); c.x=H.x-1; c.z=H.z+1; } c.t=(c.t||0)+dt; let tx=H.x-S(H.ang)*1.2+C(H.ang)*.7, tz=H.z-C(H.ang)*1.2-S(H.ang)*.7, s=5; if(H.cubAt&&(H.cubAt.t-=dt)>0){ tx=H.cubAt.x; tz=H.cubAt.z; s=16; } const dx=tx-c.x, dz=tz-c.z, d=Math.hypot(dx,dz); if(d>.1){ const v=Math.min(d,s*dt*(.4+Math.min(1,d))); c.x+=dx/d*v; c.z+=dz/d*v; if(d>.25) c.a=U.ang(c.a||0,Math.atan2(dx,dz),.25); } c.g.position.set(c.x,Math.abs(S(c.t*13))*.1*Math.min(1,d),c.z); c.g.rotation.y=c.a||0; } else if(hr.cub&&hr.cub.g.parent){ hr.cub.g.parent.remove(hr.cub.g); } };
V.cub=()=>{ const m=new V.Mold(), c='#f5a83d', d='#b5661c', k='#3a2010', w='#fff3dc'; m.sph(.2,c,0,.24,-.05,.95,.85,1.25,d); m.sph(.13,w,0,.19,.06,.9,.8,1); m.sph(.22,c,0,.42,.22,1.05,.92,.95,d); m.sph(.11,w,0,.35,.38,1.1,.75,.7); for(const e of [-1,1]){ m.sph(.07,c,e*.15,.6,.17); m.sph(.035,'#2a1408',e*.08,.45,.41,1,1.2,.6); for(const z of [.12,-.2]) m.sph(.065,c,e*.11,.07,z,1,1.1,1.2,d); m.box(.09,.018,.02,k,e*.17,.4,.36,0,e*.5,e*.2); } m.sph(.03,'#d9606a',0,.39,.46); for(let i=0;i<3;i++) m.box(.15-i*.03,.02,.03,k,0,.62-i*.035,.24+i*.055,-.6+i*.2); for(let i=0;i<3;i++) m.tor(.19-Math.abs(i-1)*.012,.014,k,0,.25,-.18+i*.12,0,0,0,3.14); m.tube('cubt',[[0,.26,-.28],[0,.36,-.46],[0,.56,-.48]],.04,c); m.sph(.05,k,0,.58,-.48); return {g:m.mesh()}; };
})();
