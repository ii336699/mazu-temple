/* 沙漠地下城：戰鬥。主角、武器、打擊、狀態、機關、掉落。怪物的腦袋在 mobs.js。
   DG.sim=true 時完全不碰畫面，給機器人跑平衡用。 */
(function(){
'use strict';
const DG=window.DG, U=DG.U, FX=DG.FX, V=DG.V, AU=DG.AU, PI=Math.PI, hyp=Math.hypot;
let W=null, P=null, H=null; const g=DG.G={};
for(const [k,get,set] of [['W',()=>W,v=>{W=v;}],['P',()=>P,v=>{P=v;}],['H',()=>H,v=>{H=v;}]]) Object.defineProperty(DG,k,{get,set,configurable:true});
const sim=()=>DG.sim, snd=(k,m)=>{ if(!DG.sim) AU.play(k,m); };
const T=()=>DG.T;

/* ---------- 數值 ---------- */
const KEYS=['hp','atk','atkDmg','crit','cdmg','aspd','speed','area','skill','skArea','cdr','knock','wall','elite','def','lowDef','fullAtk','halfAtk','shAtk','crowd','dodge','trap','boom','safe','magnet','coin','shop','dash','ult','heal','oasis','noOasis','hunt','forge','echo','twice','linkDmg','linkCrit','slowDmg','pick','mobHp'];
const HOOK=['trapRoom','hit','skillHit','skill','dash','dashEnd','ult','kill','hurt','room','clear','tick','pre','guard','get'];
DG.boonV=b=>{ const B=DG.BOONS[b.id]; if(B.duo) return 1; const l=(b.lv||1)-1; if(B.int) return B.v[b.r]+l; const v=B.v[b.r]*(1+.3*l); return B.cap?Math.min(B.cap,v):v; };
DG.fk=k=>!!(P&&P.fg&&P.fg.includes(k));
DG.restat=()=>{ const s={}; for(const k of KEYS) s[k]=0; const add=o=>{ if(o) for(const k in o) s[k]=(s[k]||0)+o[k]; }; const hk={}; for(const k of HOOK) hk[k]=[];
  const SV=DG.SV;
  for(const t of DG.TALENT){ const l=(SV.tal[t.k]|0); if(l&&t.stat&&!P.pure) add(t.stat(l)); }
  for(const b of P.boons){ const B=DG.BOONS[b.id], v=DG.boonV(b); if(B.stat) add(B.stat(v,b,P)); for(const k of HOOK) if(B[k]) hk[k].push({f:B[k],v,b}); }
  for(const r of P.relics){ const R=DG.RELICS[r.id]; if(R.stat) add(R.stat()); for(const k of HOOK) if(R[k]) hk[k].push({f:R[k],v:1,b:r}); if(r.id==='mirror'&&R.room) hk.trapRoom.push({f:R.room,v:1,b:r}); }
  for(const q of P.cards||[]){ const C=DG.CARDS[q[0]], v=C.v[U.clamp(q[1]-1,0,2)]; if(C.stat) add(C.stat(v)); const st=(P.cst=P.cst||{}), b=st[q[0]]=st[q[0]]||{}; for(const k of HOOK) if(C[k]) hk[k].push({f:C[k],v,b}); }
  for(const a of P.affix) add({[DG.AFFIX[a.k].s]:a.v}); add(P.extra);
  if(H) for(const k in H.buff) if(H.buff[k].stat) add(H.buff[k].stat);
  const wm=Math.min(10,SV.wm[P.w]|0); s.atk+=P.pure?0:wm*.02;
  const old=P.maxHp; P.maxHp=Math.max(30,Math.round(100+s.hp+(P.hpAdd||0))); if(old&&P.maxHp>old) P.hp+=P.maxHp-old; P.hp=Math.min(P.hp,P.maxHp);
  s.crit+=DG.WEAPONS[P.w].crit; add(DG.WEAPONS[P.w].stat); if(DG.fk('hawk')){ s.crit+=.1; s.atkDmg+=.12; }
  DG.ST=s; DG.HK=hk; if(H){ H.dashMax=1+Math.max(0,s.dash); } };
g.restat=DG.restat;
const run=(k,c)=>{ const L=DG.HK[k]; if(!L.length) return c; const was=c.b; for(const h of L.slice()){ c.b=h.b; h.f(c,h.v,c.dt); } c.b=was; return c; };
DG.hook=(k,c={})=>{ c.g=g; if(H){ if(c.x==null) c.x=H.x; if(c.z==null) c.z=H.z; } return run(k,c); };
const pow=DG.pow=()=>{ const S=DG.ST, w=DG.WEAPONS[P.w]; let a=1+S.atk; if(P.hp>=P.maxHp*.8) a+=S.fullAtk; if(P.hp<P.maxHp*.5) a+=S.halfAtk; if(H&&H.sh>0) a+=S.shAtk; if(S.crowd&&W&&W.mobs.length>=5) a+=S.crowd; return w.atk*(1+.16*P.wlv)*Math.max(.2,a); };

/* ---------- 房間和碰撞 ---------- */
DG.world=()=>W;
function push(o,r,fly){ let hit=0; const hx=W.hx-r, hz=W.hz-r; if(o.x>hx){ o.x=hx; hit=1; } else if(o.x<-hx){ o.x=-hx; hit=1; } if(o.z>hz){ o.z=hz; hit=1; } else if(o.z<-hz){ o.z=-hz; hit=1; } if(fly) return hit;
  for(const b of W.solid){ if(b.r){ const dx=o.x-b.x, dz=o.z-b.z, d=hyp(dx,dz), q=b.r+r; if(d<q){ const k=d>1e-4?q/d:1; o.x=b.x+(d>1e-4?dx*k:q); o.z=b.z+dz*k; hit=2; } } else { const cx=U.clamp(o.x,b.x-b.w/2,b.x+b.w/2), cz=U.clamp(o.z,b.z-b.d/2,b.z+b.d/2), dx=o.x-cx, dz=o.z-cz, d=hyp(dx,dz); if(d<r){ if(d>1e-4){ o.x=cx+dx/d*r; o.z=cz+dz/d*r; } else { const l=o.x-(b.x-b.w/2), rr=b.x+b.w/2-o.x, t=o.z-(b.z-b.d/2), u=b.z+b.d/2-o.z, m=Math.min(l,rr,t,u); if(m===l) o.x=b.x-b.w/2-r; else if(m===rr) o.x=b.x+b.w/2+r; else if(m===t) o.z=b.z-b.d/2-r; else o.z=b.z+b.d/2+r; } hit=2; } } } return hit; }
const blocked=(x,z,r=.1)=>{ if(Math.abs(x)>W.hx-r||Math.abs(z)>W.hz-r) return true; for(const b of W.solid){ if(b.r){ if(hyp(x-b.x,z-b.z)<b.r+r) return true; } else if(Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r) return true; } return false; };
const ray=(x,z,a,L)=>{ let l=.4; for(;l<L;l+=.25) if(blocked(x+Math.sin(a)*l,z+Math.cos(a)*l,.05)) break; return Math.min(L,l); };
const spot=(x,z,r=1,near=0)=>{ for(let i=0;i<40;i++){ const a=W.rnd()*6.283, d=near?near*(.4+W.rnd()*.8):0; const X=near?x+Math.cos(a)*d:(W.rnd()*2-1)*(W.hx-1.2), Z=near?z+Math.sin(a)*d:(W.rnd()*2-1)*(W.hz-1.2); if(!blocked(X,Z,r)) return {x:X,z:Z}; } return {x:U.clamp(x,-W.hx+1,W.hx-1),z:U.clamp(z,-W.hz+1,W.hz-1)}; };
Object.assign(g,{push,blocked,ray,spot});
const at=(x,z,A,B)=>hyp(x-A,z-B);

DG.enter=(L,run_)=>{ P=DG.P=run_; const floor=L.floor||0; if(W) DG.leaveRoom();
  W=DG.W={L,hx:L.hx,hz:L.hz,floor,mobs:[],shots:[],zones:[],tele:[],late:[],drops:[],haz:[],solid:[],t:0,on:false,kills:0,rnd:U.rng((L.seed||1)*7919+13),icd:{},cap:{},waves:(L.waves||[]).slice(),wn:0,wt:0,dmg:0,took:0,ally:[],props:[],use:[]};
  for(const o of L.obs||[]) W.solid.push(o); for(const c of L.cor||[]) W.solid.push({x:c[0],z:c[1],w:c[2],d:c[3]});
  const s=L.start||{x:0,z:L.hz-1.6,ang:PI}; H=DG.H={x:s.x,z:s.z,ang:s.ang==null?PI:s.ang,face:PI,vx:0,vz:0,mv:0,sh:0,inv:0,dash:0,dashN:1,dashMax:1,dashCd:0,sk:P.skCd||0,en:P.en||0,combo:0,ct:0,act:null,buff:{},trails:[],pst:{},qs:0,spin:0,t:0,cubT:0,cubN:0,hurtT:0,ultT:0,dead:0,pt:null,atkN:0,orb:0,auto:0};
  DG.restat(); H.dashN=H.dashMax; DG.PEND=null;
  if(!sim()){ W.g=new (T().Group)(); DG.scene.add(W.g); FX.init(W.g); if(DG.V.room&&!L.camp){ W.room=V.room(L,DG.phone); W.g.add(W.room); W.fires=(W.room.userData.fires||[]).map(f=>{ const o=V.fire(V.TH[L.th].tor); o.position.set(f[0],f[1],f[2]); W.g.add(o); return o; }); } }
  for(const h of L.haz||[]) addHaz(h);
  W.fight=!!(L.waves&&L.waves.length)||!!L.boss; if(W.fight&&!L.done) DG.hook('room'); else if(L.tk==='trap') DG.hook('trapRoom'); };
DG.leaveRoom=()=>{ if(!W) return; if(P&&H){ P.en=H.en; P.skCd=Math.min(H.sk,2); } if(!sim()){ for(const m of W.mobs) m.rig&&m.rig.dispose(); FX.free(); V.free(W.g); } W=DG.W=null; };

/* ---------- 找人 ---------- */
const alive=m=>!m.dead&&!m.hid;
g.d2=(m,x,z)=>(m.x-x)**2+(m.z-z)**2;
g.nearest=(x,z,r,n)=>W.mobs.filter(m=>alive(m)&&at(m.x,m.z,x,z)<r+m.r).sort((a,b)=>g.d2(a,x,z)-g.d2(b,x,z)).slice(0,n);
g.near=(x,z,r)=>{ let b=null, q=1e9; for(const m of W.mobs) if(alive(m)){ const d=at(m.x,m.z,x,z)-m.r; if(d<r&&d<q){ q=d; b=m; } } return b; };
g.anyMob=()=>{ const l=W?W.mobs.filter(alive):[]; return l.length?l[(W.rnd()*l.length)|0]:null; };
g.each=f=>{ for(const m of W.mobs.slice()) if(alive(m)) f(m); };
g.rnd=()=>W?W.rnd():Math.random();
g.icd=(k,s)=>{ if((W.icd[k]||0)>W.t) return false; W.icd[k]=W.t+s; return true; };
g.cap=(k,n)=>{ const c=W.cap[k]|0; if(c>=n) return false; W.cap[k]=c+1; return true; };
g.has=id=>P.boons.some(b=>b.id===id)||P.relics.some(r=>r.id===id);
g.later=(s,f)=>{ if(W) W.late.push({t:s,f}); };
g.buff=(k,s,o)=>{ H.buff[k]=Object.assign({t:s},o); if(o&&o.stat) DG.restat(); };
g.skillReady=()=>{ H.sk=0; }; g.cool=s=>{ H.sk=Math.max(0,H.sk-s); };
g.boonCount=()=>P.boons.filter(b=>!DG.BOONS[b.id].duo).length;
g.shard=n=>{ P.shard=(P.shard|0)+n; if(!sim()) DG.UI&&DG.UI.toast&&DG.UI.toast('破地圖 '+Math.min(3,P.shard)+' / 3','map'); };
g.maxHp=n=>{ P.hpAdd=(P.hpAdd||0)+n; DG.restat(); };
g.mat=(k,n)=>{ P.mat[k]=(P.mat[k]|0)+n; };
g.then=k=>{ (P.pend=P.pend||[]).push(k); };
g.weaponUp=()=>{ P.wlv=Math.min(5,P.wlv+1); if(P.wlv===2||P.wlv===4) g.then('branch'); };
Object.defineProperty(g,'P',{get:()=>P}); Object.defineProperty(g,'H',{get:()=>H}); Object.defineProperty(g,'W',{get:()=>W});
g.heal=(n,raw)=>{ if(P.hp<=0||n<=0) return 0; const S=DG.ST, k=raw?n:n*(1+S.heal), a=Math.min(P.maxHp-P.hp,k); P.hp+=a; if(a>=1&&H&&!sim()){ FX.num(H.x,1.9,H.z,'+'+Math.round(a),'#8df0a0',0); FX.burst(H.x,.6,H.z,6,'#8df0a0',{sp:.8,up:2.2,g:0,s:.14}); snd('heal'); } return a; };
g.hurtRaw=n=>{ P.hp=Math.max(1,P.hp-n); };
g.shield=(n,max)=>{ if(!H) return; const c=max?Math.max(max,H.sh):Math.max(60,H.sh); H.sh=Math.min(c,H.sh+n); if(!sim()){ snd('shield'); FX.wave(H.x,H.z,1.2,'#8fe0ff',.35); } };
g.coin=(n)=>{ let k=n; if(n>0){ const q=n*(1+DG.ST.coin)+(P.cf||0); k=Math.floor(q+1e-6); P.cf=q-k; } P.coin=Math.max(0,P.coin+k); if(n>0) P.got=(P.got|0)+k; const S=P.boons.some(b=>b.id==='cai_rich'); if(S) DG.restat(); return k; };

/* ---------- 打人 ---------- */
const S_=()=>DG.ST;
function hurtMob(m,d,o={}){ if(m.dead||m.hid||m.inv||!(d>0)) return 0; const S=S_(); let k=1;
  if(m.boss||m.elite) k+=S.elite; if(m.slowT>0||m.stunT>0) k+=S.slowDmg; if(m.link>0) k+=S.linkDmg; if(m.weak>0) k*=1.35; if(m.lock) k*=.12;
  let blk=0; if(m.front>0&&!o.pure&&o.fx!=null&&m.stunT<=0){ const a=Math.atan2(o.fx-m.x,o.fz-m.z); if(Math.abs(U.dang(m.ang,a))<1.15){ k*=.3; blk=1; } }
  d*=k*(.94+W.rnd()*.12); if(m.gs>0){ const q=Math.min(m.gs,d); m.gs-=q; d-=q; m.gsT=6; if(m.gs<=0){ m.gs=0; if(!sim()){ FX.wave(m.x,m.z,1.6,'#8fe0ff'); snd('glass'); } } if(d<=0){ if(!sim()) FX.num(m.x,m.top,m.z,Math.round(q),'#a8e6ff',0); return 0; } }
  m.hp-=d; W.dmg+=d; m.flash=1; if(!sim()){ FX.num(m.x,m.top+.1,m.z,Math.max(1,Math.round(d)),blk?'#b8b0a8':o.crit?'#ffd84a':o.col||(o.src==='atk'||o.src==='skill'?'#fff6e4':'#bfe4ff'),o.crit?1:d>pow()*4?2:0); if(blk){ snd('spike',.5); FX.burst(m.x,.9,m.z,4,'#ffe9b0',{sp:3,s:.1,l:.25}); } }
  if(m.link>0&&!o.n){ const q=d*m.linkS; for(const e of W.mobs.slice()) if(e!==m&&e.link>0&&alive(e)) hurtMob(e,q,{n:1,src:'link',col:'#ffb0cf'}); }
  if(m.boss&&m.onHurt) m.onHurt(m); if(m.hp<=0) kill(m,o); return d; }
function kill(m,o={}){ if(m.dead) return; if(m.k==='jar'&&!m.blown){ m.hp=1; m.blown=1; m.inv=1; m.s='fuse'; m.st=0; m.fuse=.42; return; } m.dead=1; m.dt=0; W.kills++; P.kills=(P.kills|0)+1; const c={g,m,x:H.x,z:H.z}; if(!o.quiet) run('kill',c); H.en=Math.min(100,H.en+(m.boss?0:m.elite?10:2.6)*(1+S_().ult));
  DG.SV.dex.m[m.k]=(DG.SV.dex.m[m.k]|0)+1; if(!sim()){ const cc=V.MC[m.k]||'#ffcf7a'; FX.burst(m.x,.6,m.z,m.boss?46:m.elite?24:12,cc,{sp:m.boss?6:3.6,up:3,s:.2,l:.6,hard:1}); FX.burst(m.x,.5,m.z,8,'#ffe9b0',{sp:2,up:2,g:2}); snd('kill'); if(m.elite){ FX.kick(.6); FX.hold(.09); } }
  DG.onKill&&DG.onKill(m,o); }
g.kill=kill;
/* 來源 src：atk 普攻、skill 技能、ult、boon、relic、trap */
function strike(m,mul,o={}){ if(!m||m.dead||m.hid||m.inv) return 0; const S=S_(), src=o.src||'atk', c={g,m,mul,crit:false,x:H.x,z:H.z}; let cr=0;
  if(src==='atk'){ c.mul*=1+S.atkDmg; run('pre',c); if(DG.fk('back')&&Math.abs(U.dang(m.ang,Math.atan2(H.x-m.x,H.z-m.z)))>1.45) c.mul*=1.7; if(DG.fk('pierce')){ m.pn=(m.pnT||0)>W.t?Math.min(5,(m.pn|0)+1):0; m.pnT=W.t+3; c.mul*=1+.08*m.pn; } if(H.buff.sure){ cr=1; c.mul*=1+H.buff.sure.v; if(!H.buff.sure.used){ H.buff.sure.used=1; H.buff.sure.t=Math.min(H.buff.sure.t,.12); } } }
  if(src==='skill') c.mul*=1+S.skill;
  if(src==='atk'||src==='skill'||src==='ult') if(cr||W.rnd()<S.crit+(m.link>0?S.linkCrit:0)){ c.crit=true; c.mul*=1.6+S.cdmg; }
  const hp0=m.hp, d=hurtMob(m,pow()*c.mul,{src,crit:c.crit,fx:o.fx==null?H.x:o.fx,fz:o.fz==null?H.z:o.fz});
  if(!m.dead){ if(o.slow) g.slow(m,o.slow[0],o.slow[1]); if(o.stun) g.stun(m,o.stun); if(o.knock) knock(m,o.kx==null?m.x-(o.fx==null?H.x:o.fx):o.kx,o.kz==null?m.z-(o.fz==null?H.z:o.fz):o.kz,o.knock); }
  if(src==='atk'){ H.gain=(H.gain||0)+1; if(H.gain<=5) H.en=Math.min(100,H.en+1.5*(1+S.ult)); if(DG.fk('sunburn')) g.burn(m,.24,2.5); if(DG.fk('venom')) g.poison(m,.13,3); if(DG.fk('quick')){ H.qs=Math.min(8,H.qs+1); H.qt=1.6; } run('hit',c); if(S.twice&&!o.tw&&W.rnd()<S.twice) g.later(.08,()=>{ if(alive(m)) strike(m,mul,Object.assign({},o,{tw:1})); }); if(!sim()){ snd(c.crit?'crit':'hit'); const a=Math.atan2(m.x-H.x,m.z-H.z); FX.burst(m.x-Math.sin(a)*m.r*.6,.8,m.z-Math.cos(a)*m.r*.6,c.crit?9:5,c.crit?'#ffd84a':'#fff0cf',{sp:4.6,dx:Math.sin(a),dz:Math.cos(a),up:1.4,s:.13,l:.28}); FX.hold(c.crit?.055:o.heavy?.06:.026); FX.kick(c.crit?.36:o.heavy?.42:.2); if(c.crit||o.heavy) DG.buzz(12); } }
  if(src==='skill'){ H.en=Math.min(100,H.en+.8*(1+S.ult)); run('skillHit',c); if(!sim()){ snd('hit'); FX.hold(.03); FX.kick(.26); FX.burst(m.x,.8,m.z,6,'#ffe2a0',{sp:3.8,s:.14,l:.3}); } }
  return d; }
g.strike=strike; g.hurtMob=hurtMob;
function knock(m,dx,dz,k){ if(m.boss||m.heavy) k*=m.boss?0:.25; if(m.k==='golem') k*=.3; k*=1+S_().knock+(DG.fk('heavy')?.6:0); if(k<.3) return; const l=hyp(dx,dz)||1; m.kx=(m.kx||0)*.3+dx/l*k; m.kz=(m.kz||0)*.3+dz/l*k; m.kw=0; if(k>5&&!m.elite&&m.s==='wind'&&!m.steady){ m.s='rest'; m.st=0; m.rest=.5; endTele(m); } }
g.knock=knock;
g.aoe=(x,z,r,mul,o={})=>{ r*=o.src==='boon'||o.src==='relic'?1:1; let n=0; for(const m of W.mobs.slice()) if(alive(m)&&at(m.x,m.z,x,z)<r+m.r){ strike(m,mul,Object.assign({src:'boon',fx:x,fz:z},{slow:o.slow,stun:o.stun,knock:o.knock,src:o.src||'boon'})); n++; } breakAt(x,z,r); if(!sim()) fxAt(o.fx,x,z,r); return n; };
g.slow=(m,k,t)=>{ if(m.boss) k*=.5; m.slowT=Math.max(m.slowT||0,t); m.slowK=Math.max(m.slowT>0?m.slowK||0:0,k); };
g.stun=(m,t)=>{ if(m.boss){ g.slow(m,.4,t*.7); return; } if(m.elite) t*=.55; m.stunT=Math.max(m.stunT||0,t); if(m.s==='wind'||m.s==='strike'){ m.s='rest'; m.st=0; m.rest=.3; } endTele(m); };
g.burn=(m,mul,t)=>{ m.burnT=Math.max(m.burnT||0,t); m.burnM=Math.max(m.burnM||0,mul); };
g.poison=(m,mul,t)=>{ m.poiT=t; m.poiN=Math.min(6,(m.poiT>0?m.poiN|0:0)+1); m.poiM=Math.max(m.poiM||0,mul); };
g.link=(m,t,s)=>{ m.link=Math.max(m.link||0,t); m.linkS=Math.max(m.linkS||0,s); if(!sim()&&W.icd.lk<W.t){ W.icd.lk=W.t+.1; } };
g.mark=(m,mul)=>{ m.mk=(m.mk|0)+1; m.mkT=8; if(m.mk>=5){ m.mk=0; const x=m.x,z=m.z; g.aoe(x,z,1.9,mul,{src:'boon',fx:'ink'}); if(g.has('duo_idea')&&alive(m)) g.thunder(m,1); } };
g.chain=(m,n,mul)=>{ let a=m; const seen=new Set([m]); for(let i=0;i<n;i++){ let b=null,q=36; for(const e of W.mobs) if(alive(e)&&!seen.has(e)){ const d=g.d2(e,a.x,a.z); if(d<q){ q=d; b=e; } } if(!b){ if(seen.size===1&&alive(m)){ if(!sim()) FX.bolt(m.x,3.4,m.z,m.x,.5,m.z,'#c7b0ff',.05,.18); strike(m,mul*1.3*(m.slowT>0&&g.has('duo_storm')?2:1),{src:'boon'}); } break; } seen.add(b); if(!sim()) FX.bolt(a.x,.9,a.z,b.x,.9,b.z,'#c7b0ff',.05,.18); strike(b,mul*(b.slowT>0&&g.has('duo_storm')?2:1),{src:'boon'}); a=b; } if(!sim()&&seen.size>1) snd('orb',.8); };
g.thunder=(m,mul)=>{ if(!alive(m)) return; if(!sim()){ FX.bolt(m.x+1,11,m.z-1,m.x,.1,m.z,'#d8c8ff',.13,.26); FX.wave(m.x,m.z,1.5,'#c7b0ff',.3); FX.glow(m.x,.6,m.z,3,'#c7b0ff',.22); snd('thunder',.7); FX.kick(.25); } const k=m.slowT>0&&g.has('duo_storm')?2:1; for(const e of W.mobs.slice()) if(alive(e)&&at(e.x,e.z,m.x,m.z)<.9+e.r) strike(e,mul*k,{src:'boon',stun:.18}); };
g.fall=(x,z,r,mul,kind)=>{ const w=FX.warn('circle',x,z,{r,c:'#ffd45a'}); W.tele.push({t:0,d:.36,w,mine:1,f:()=>{ g.aoe(x,z,r,mul,{src:kind==='meteor'?'atk2':'boon',knock:4,fx:kind==='ingot'?'gold':'rock'}); }}); };
g.pull=(x,z,r,k)=>{ g.each(m=>{ const d=at(m.x,m.z,x,z); if(d<r&&!m.boss){ m.kx=(x-m.x)/(d||1)*k*Math.min(1,d/3); m.kz=(z-m.z)/(d||1)*k*Math.min(1,d/3); m.kw=1; } }); if(!sim()) FX.wave(x,z,r*.7,'#ff86b6',.4); };
g.roller=(m,mul)=>{ const a=Math.atan2(m.x-H.x,m.z-H.z); shot({own:'h',kind:'sun',x:H.x,z:H.z,a,sp:10,r:.95,l:1.6,pierce:99,mul,src:'relic',knock:7}); snd('heavy'); };
g.trail=(mul,o)=>{ H.trails.push({mul,o:o||{},hit:new Set()}); };
g.cub=(v,dt)=>{ if(!W.on) return; H.cubT-=dt; H.cubOn=1; if(H.cubT<=0){ const m=g.near(H.x,H.z,8); if(m){ H.cubT=2; const b=g.has('duo_bite'); H.cubAt={x:m.x,z:m.z,t:.45}; g.later(.16,()=>{ if(alive(m)) strike(m,v*(b?2:1),{src:'boon'}); if(!sim()) fxAt('claw',m.x,m.z,1); if(b&&g.cap('bite',8)) g.drop('coin',m.x,m.z,1); }); } } };
g.magnet=()=>{ for(const d of W.drops) d.go=1; };

/* ---------- 打到主角 ---------- */
g.hurt=(d,o={})=>{ if(!W||H.dead||P.hp<=0) return 0; if(W.bossDead||(W.cleared&&W.fight)) return -1; if(H.inv>0||H.dash>0||H.ultT>0) return -1; const S=S_(); if(W.rnd()<S.dodge){ H.inv=.35; if(!sim()) FX.num(H.x,1.9,H.z,'閃過','#d8f0ff',1); return -1; }
  const heat=P.heat|0; let k=o.trap?1:DG.FLOOR[W.floor].dmg; if(heat>=3) k*=1.15; if(o.trap){ k*=Math.max(.1,1-S.trap); if(heat>=5) k*=1.3; } d*=k; const c={g,x:H.x,z:H.z}; for(const h of DG.HK.guard){ c.b=h.b; d=h.f(c,d); }
  let red=1-Math.min(.6,S.def); if(P.hp<P.maxHp*.35) red*=1-S.lowDef; if(DG.fk('iron')&&H.act&&H.act.k==='atk') red*=.6; d=Math.max(1,d*red);
  if(H.sh>0){ const q=Math.min(H.sh,d); H.sh-=q; d-=q; } H.inv=.55; H.hurtT=.4; H.en=Math.min(100,H.en+5); d=Math.round(d); W.took+=d; if(d>0){ P.hp-=d; P.took=(P.took|0)+d; }
  if(o.kx!=null){ H.vx=o.kx; H.vz=o.kz; } if(!sim()){ snd('hurt'); FX.kick(.7); FX.hold(.05); DG.buzz(35); if(d>0) FX.num(H.x,1.8,H.z,'−'+d,'#ff7a6a',1); FX.burst(H.x,.8,H.z,9,'#ff8a6a',{sp:3.4}); DG.UI&&DG.UI.hurt&&DG.UI.hurt(); }
  run('hurt',c); if(P.hp<=0) down(); return d; };
function down(){ let rv=P.relics.find(r=>DG.RELICS[r.id].revive&&!r.used), k=0; if(rv){ rv.used=1; k=.4; } else if((DG.SV.tal.revive|0)&&!P.rev&&!P.pure){ P.rev=1; k=.3; }
  if(k){ P.hp=Math.round(P.maxHp*k); H.inv=2.2; if(!sim()){ FX.wave(H.x,H.z,6,'#ffd45a',.6); FX.burst(H.x,.8,H.z,40,'#ffd45a',{sp:5,up:4}); snd('level'); DG.UI.toast&&DG.UI.toast('你站起來了','heart'); } g.each(m=>{ if(at(m.x,m.z,H.x,H.z)<5) knock(m,m.x-H.x,m.z-H.z,9); }); W.shots=W.shots.filter(s=>{ if(s.own==='m'){ rm(s); return false; } return true; }); return; }
  P.hp=0; H.dead=1; H.deadT=0; if(!sim()){ snd('lose'); FX.hold(.2); FX.kick(1); } DG.onDead&&DG.onDead(); }

/* ---------- 飛出去的東西 ---------- */
const SHOT={arrow:['#ffe9b0',.12],dagger:['#e6f4ff',.12],spear:['#ffd45a',.3],orb:['#8ff0d8',.3],wave:['#ffe0a0',.6],sun:['#ffb03a',.8],venom:['#9be04a',.26],water:['#7fe3f2',.26],petal:['#ff9cc4',.22],sunb:['#ffc24a',.26],wind:['#c79be6',.34],stone:['#c9b8a0',.3],bball:['#ffb040',1.1]};
const sm=new Map();
function shotMesh(s){ const q=SHOT[s.kind]||SHOT.orb, G=new (T().Group)(); let m=sm.get(s.kind); if(!m){ m={g:V.glowMat(q[0],.9),b:V.basic(s.own==='m'?'#fffbe8':'#ffffff',{fog:false})}; m.g.userData.keep=m.b.userData.keep=1; sm.set(s.kind,m); }
  const ball=V.G('sh',()=>{ const a=new (T().SphereGeometry)(1,10,8); a.userData.keep=true; return a; }), box=V.G('shb',()=>{ const a=new (T().ConeGeometry)(1,1,5); a.rotateX(PI/2); a.userData.keep=true; return a; });
  if(s.kind==='arrow'||s.kind==='dagger'){ const b=new (T().Mesh)(box,m.b); b.scale.set(.06,.06,.75); G.add(b); const h=new (T().Sprite)(m.g); h.scale.set(.7,.7,1); G.add(h); }
  else if(s.kind==='spear'){ const w=V.weapon('spear',P.wlv); w.position.z=-.9; G.add(w); const h=new (T().Sprite)(m.g); h.scale.set(1.6,1.6,1); G.add(h); s.own1=w; }
  else if(s.kind==='wave'){ s.dec=1; }
  else if(s.kind==='bball'||s.kind==='sun'||s.kind==='stone'){ const r=V.mob(s.kind==='stone'?'roller':'sunbug'); const b=r.p.ball; b.position.set(0,0,0); b.parent.remove(b); const k=s.r/.5; b.scale.setScalar(k); G.add(b); s.roll=b; s.rig=r; }
  else { const b=new (T().Mesh)(ball,m.b); b.scale.setScalar(s.r*.55); G.add(b); const h=new (T().Sprite)(m.g); h.scale.setScalar(s.r*4.6); h.scale.z=1; G.add(h); const k=new (T().Mesh)(ball,m.c||(m.c=(()=>{ const a=V.basic(q[0],{fog:false}); a.userData.keep=1; return a; })())); k.scale.setScalar(s.r*.92); k.material.transparent=true; k.material.opacity=.75; G.add(k); }
  G.position.set(s.x,s.y,s.z); G.rotation.y=s.a; return G; }
function shot(s){ if(s.own==='m'&&W.shots.length>150) return null; s.y=s.y||(s.kind==='bball'||s.kind==='sun'||s.kind==='stone'?s.r:.75); s.vx=Math.sin(s.a)*s.sp; s.vz=Math.cos(s.a)*s.sp; s.t=0; s.hit=new Set(); s.pierce=s.pierce||0; if(!sim()){ s.m=shotMesh(s); W.g.add(s.m); if(s.dec){ s.s0=0; } } W.shots.push(s); return s; }
const rm=s=>{ if(s.m){ if(s.own1) V.free(s.own1); if(s.rig){ s.rig.mat.dispose(); s.rig.free&&s.rig.free(); } if(s.m.parent) s.m.parent.remove(s.m); s.m=null; } };
g.shot=shot; g.rmShot=rm;
g.clearShots=()=>{ for(const s of W.shots) if(s.own==='m'){ if(!sim()) FX.burst(s.x,s.y,s.z,3,'#ffe9b0',{sp:1.4,s:.1}); rm(s); } W.shots=W.shots.filter(s=>s.own!=='m'); };
function shots(dt){ for(let i=W.shots.length-1;i>=0;i--){ const s=W.shots[i]; if(!s) continue; s.t+=dt; let end=s.t>=s.l;
    if(s.home&&s.own==='h'){ const m=g.near(s.x,s.z,6); if(m&&!s.hit.has(m)){ const a=U.ang(Math.atan2(s.vx,s.vz),Math.atan2(m.x-s.x,m.z-s.z),Math.min(1,s.home*dt)); s.a=a; s.vx=Math.sin(a)*s.sp; s.vz=Math.cos(a)*s.sp; } }
    if(s.back){ if(!s.ret&&s.t>=s.l*.45){ s.ret=1; s.hit.clear(); s.l=9; } if(s.ret){ const a=Math.atan2(H.x-s.x,H.z-s.z); s.a=a; s.vx=Math.sin(a)*s.sp*1.1; s.vz=Math.cos(a)*s.sp*1.1; if(at(s.x,s.z,H.x,H.z)<.9||s.t>3) end=true; else end=false; } }
    if(s.acc){ s.vx*=1+s.acc*dt; s.vz*=1+s.acc*dt; } if(s.turn){ const c=Math.cos(s.turn*dt), n=Math.sin(s.turn*dt), x=s.vx*c+s.vz*n; s.vz=s.vz*c-s.vx*n; s.vx=x; s.a=Math.atan2(s.vx,s.vz); }
    s.x+=s.vx*dt; s.z+=s.vz*dt;
    if(!s.ghost&&!s.ret){ if(s.bounce>0||s.kind==='bball'){ const r=s.r*.8; let b=0; if(Math.abs(s.x)>W.hx-r){ s.x=U.clamp(s.x,-W.hx+r,W.hx-r); s.vx=-s.vx; b=1; } if(Math.abs(s.z)>W.hz-r){ s.z=U.clamp(s.z,-W.hz+r,W.hz-r); s.vz=-s.vz; b=1; } for(const o of W.solid){ const ox=o.r?o.x:U.clamp(s.x,o.x-o.w/2,o.x+o.w/2), oz=o.r?o.z:U.clamp(s.z,o.z-o.d/2,o.z+o.d/2), q=(o.r||0)+r, d=at(s.x,s.z,ox,oz); if(d<q&&d>1e-3){ const nx=(s.x-ox)/d, nz=(s.z-oz)/d, dot=s.vx*nx+s.vz*nz; if(dot<0){ s.vx-=2*dot*nx; s.vz-=2*dot*nz; b=1; } s.x=ox+nx*q; s.z=oz+nz*q; } } if(b){ s.a=Math.atan2(s.vx,s.vz); s.bn=(s.bn|0)+1; if(s.own==='h') s.hit.clear(); if(!sim()){ snd('boom',.35); FX.kick(.25); FX.burst(s.x,.4,s.z,8,'#ffcf7a',{sp:3}); } if(s.bounce&&s.bn>s.bounce) end=true; s.onB&&s.onB(s); } }
      else if(blocked(s.x,s.z,s.own==='m'?Math.min(.12,s.r*.4):.05)){ end=true; breakAt(s.x,s.z,.4); if(!sim()) FX.burst(s.x,s.y,s.z,4,(SHOT[s.kind]||SHOT.orb)[0],{sp:2,s:.1,l:.25}); } }
    if(s.own==='h'){ for(const m of W.mobs.slice()){ if(!alive(m)||s.hit.has(m)||at(m.x,m.z,s.x,s.z)>s.r+m.r) continue; s.hit.add(m); strike(m,s.mul,{src:s.src||'atk',knock:s.knock,kx:s.vx,kz:s.vz,fx:s.x-s.vx*.1,fz:s.z-s.vz*.1}); if(s.boom) g.aoe(s.x,s.z,s.boom,s.mul*.6,{src:'boon',fx:'boom'}); if(s.stun&&!m.dead) g.stun(m,s.stun); if(s.pierce--<=0){ end=true; break; } } if(breakAt(s.x,s.z,s.r)&&s.pierce<=0) end=true; }
    else { if(at(s.x,s.z,H.x,H.z)<s.r*.85+.3&&!s.hit.has(H)){ const r=g.hurt(s.dmg,{trap:s.trap,kx:s.push?s.vx*.6:null,kz:s.vz*.6}); if(r>=0){ s.hit.add(H); if(!s.keep) end=true; if(s.slow) H.slowT=s.slow; } else if(s.keep) { s.hit.add(H); g.later(.4,()=>s.hit.delete(H)); } } if(s.mobs) for(const m of W.mobs.slice()) if(alive(m)&&m!==s.from&&!s.hit.has(m)&&at(m.x,m.z,s.x,s.z)<s.r+m.r){ s.hit.add(m); hurtMob(m,s.mobs,{src:'trap',pure:1}); knock(m,s.vx,s.vz,8); } }
    if(s.trail&&(s.tk=(s.tk||0)+dt)>.22){ s.tk=0; zone({x:s.x,z:s.z,r:.8,l:2.4,own:'m',dmg:s.trail,kind:'fire'}); }
    if(end){ s.end&&s.end(s); rm(s); const j=W.shots.indexOf(s); if(j>=0) W.shots.splice(j,1); }
    else if(s.m){ s.m.position.set(s.x,s.y+(s.arc?Math.sin(s.t/s.l*PI)*s.arc:0),s.z); s.m.rotation.y=s.a; if(s.roll) s.roll.rotation.x+=s.sp*dt/s.r; if(s.dec&&(s.s0-=dt)<=0){ s.s0=.045; FX.slash('arc',s.x-Math.sin(s.a)*.8,.7,s.z-Math.cos(s.a)*.8,{r:1.5*s.r,ang:s.a,a:2.2,c:'#ffe9b0',t:.16}); } } } }

/* ---------- 地上一片：火、毒、水、陽光 ---------- */
const ZC={fire:'#ff7a2a',venom:'#8be04a',water:'#4fc3e6',sun:'#ffcf4a',sand:'#d9ad72'};
function zone(z){ z.t=0; z.k=0; if(!sim()){ z.w=FX.warn('ring',z.x,z.z,{r:z.r,i:0,c:ZC[z.kind]}); z.w.set(1); z.w.m.material.uniforms.uO.value=z.kind==='sand'?.5:.62; } W.zones.push(z); return z; }
g.zone=zone;
function zones(dt){ for(let i=W.zones.length-1;i>=0;i--){ const z=W.zones[i]; z.t+=dt; z.k-=dt; if(z.t>=z.l){ z.w&&z.w.end(); W.zones.splice(i,1); continue; } if(z.w){ z.w.m.material.uniforms.uO.value=(z.kind==='sand'?.45:.6)*Math.min(1,z.t*5,(z.l-z.t)*3); if(Math.random()<dt*(z.kind==='fire'||z.kind==='sun'?9:4)){ const a=Math.random()*6.28,q=Math.sqrt(Math.random())*z.r; FX.burst(z.x+Math.cos(a)*q,.1,z.z+Math.sin(a)*q,1,ZC[z.kind],{sp:.3,up:z.kind==='fire'?2.6:1.3,g:z.kind==='fire'?-1:1,s:.2,l:.6}); } }
    if(z.own==='h'){ if(z.k<=0){ z.k=z.tick||.4; for(const m of W.mobs.slice()) if(alive(m)&&at(m.x,m.z,z.x,z.z)<z.r+m.r*.6) strike(m,z.mul,{src:z.src||'boon2',slow:z.slow}); } }
    else { const inn=at(H.x,H.z,z.x,z.z)<z.r; if(inn){ if(z.kind==='water'||z.kind==='sand') H.slowT=Math.max(H.slowT||0,.1); if(z.kind==='sand'&&z.pull&&!H.dash){ H.x+=(z.x-H.x)*z.pull*dt; H.z+=(z.z-H.z)*z.pull*dt; } if(z.dmg&&z.k<=0){ if(g.hurt(z.dmg,{trap:z.trap})>=0) z.k=.7; } } if(z.mob&&(z.mk=(z.mk||0)-dt)<=0){ z.mk=.5; for(const m of W.mobs.slice()) if(alive(m)&&!m.boss&&at(m.x,m.z,z.x,z.z)<z.r) hurtMob(m,z.mob,{src:'trap',pure:1}); } } } }

/* ---------- 地上先亮，過一下才打 ---------- */
g.tele=(m,k,o,d,f)=>{ const heat=P.heat|0; if(m&&m.boss&&heat>=6) d*=.88; if(m&&m.rate) d/=Math.min(1.25,m.rate); const t={t:0,d,k,o,m,f,w:FX.warn(k,o.x,o.z,o)}; W.tele.push(t); return t; };
const endTele=m=>{ for(const t of W.tele) if(t.m===m&&!t.keep){ t.dead=1; t.w.end(); } }; g.endTele=endTele;
function teles(dt){ for(let i=W.tele.length-1;i>=0;i--){ const t=W.tele[i]; if(t.dead){ W.tele.splice(i,1); continue; } if(t.m&&t.m.dead&&!t.keep){ t.w.end(); W.tele.splice(i,1); continue; } t.t+=dt; if(t.fol) t.fol(t.o,t.t/t.d); t.w.set(U.sat(t.t/t.d),t.fol?t.o:null); if(t.t>=t.d){ W.tele.splice(i,1); t.w.end(); t.f(t.o); } } }
const inArc=(o,x,z,r)=>{ const d=at(x,z,o.x,o.z); if(d>o.r+r) return false; if(d<r+.2) return true; return Math.abs(U.dang(o.ang,Math.atan2(x-o.x,z-o.z)))<o.a/2+Math.asin(Math.min(1,r/Math.max(d,r)))*.7; };
const inLine=(o,x,z,r)=>{ const s=Math.sin(o.ang), c=Math.cos(o.ang), dx=x-o.x, dz=z-o.z, f=dx*s+dz*c, q=Math.abs(dx*c-dz*s); return f>-r*.6&&f<o.l+r*.7&&q<o.w/2+r*.75; };
g.inArc=inArc; g.inLine=inLine;
/* 怪打的：範圍裡有主角就受傷；terrain 會打到罐子 */
g.foe=(k,o,dmg,x={})=>{ let h=false; if(k==='circle'){ if(at(H.x,H.z,o.x,o.z)<o.r+.18) h=true; breakAt(o.x,o.z,o.r,1); } else if(k==='arc'){ h=inArc(o,H.x,H.z,.25); breakAt(o.x+Math.sin(o.ang)*o.r*.6,o.z+Math.cos(o.ang)*o.r*.6,o.r*.6,1); } else h=inLine(o,H.x,H.z,.26); if(h){ const kx=H.x-o.x, kz=H.z-o.z, l=hyp(kx,kz)||1, q=x.push==null?5:x.push; return g.hurt(dmg,{kx:k==='line'?Math.sin(o.ang)*q:kx/l*q,kz:k==='line'?Math.cos(o.ang)*q:kz/l*q}); } return -2; };

/* ---------- 機關 ---------- */
const hzM=()=>34*DG.FLOOR[W.floor].hp;
function addHaz(h){ h.t=h.t||0; if(h.k==='jar'){ h.r=.46; h.hp=1; W.solid.push(h); if(!sim()){ h.m=V.jarMesh(); h.m.scale.setScalar(.9); h.m.position.set(h.x,0,h.z); W.g.add(h.m); } } else if(h.k==='pot'){ h.r=.4; W.solid.push(h); if(!sim()){ h.m=V.potMesh(W.L.th); h.m.position.set(h.x,0,h.z); h.m.rotation.y=h.x*7; W.g.add(h.m); } }
  else if(h.k==='spike'){ h.s=h.s||.8; h.ph=h.ph==null?W.rnd()*3:h.ph; if(!sim()){ h.m=V.spikeMesh(h.s,W.L.th); h.m.position.set(h.x,0,h.z); W.g.add(h.m); } } else if(h.k==='sand'){ h.r=h.r||2; h.z0=zone({x:h.x,z:h.z,r:h.r,l:1e9,own:'m',kind:'sand',pull:.55}); }
  else if(h.k==='vent'){ h.ph=h.ph==null?W.rnd()*3:h.ph; h.l=h.l||5; if(!sim()){ h.m=V.ventMesh(W.L.th); h.m.position.set(h.x,0,h.z); h.m.rotation.y=h.ang; W.g.add(h.m); } }
  W.haz.push(h); return h; }
g.addHaz=addHaz;
const rmSolid=h=>{ const i=W.solid.indexOf(h); if(i>=0) W.solid.splice(i,1); h.dead=1; if(h.m){ V.free(h.m); h.m=null; } };
function breakAt(x,z,r,foe){ let n=0; for(const h of W.haz) if(!h.dead&&(h.k==='pot'||h.k==='jar')&&!h.fuse&&at(h.x,h.z,x,z)<r+h.r+.12){ n++; if(h.k==='pot'){ rmSolid(h); if(!sim()){ snd('glass'); FX.burst(h.x,.4,h.z,12,V.TH[W.L.th].wl,{sp:3,up:3,s:.17,hard:1}); } P.pots=(P.pots|0)+1; const q=W.rnd(); if(q<.42&&g.cap('pot',9)) g.drop('coin',h.x,h.z,1+((W.rnd()*3)|0)); else if(q<.47&&P.hp<P.maxHp) g.drop('heart',h.x,h.z,1); else if(q<.5) g.drop('cu',h.x,h.z,1); } else { h.fuse=foe?.22:.38; h.foe=foe; h.ft=0; if(!sim()) h.w=FX.warn('circle',h.x,h.z,{r:2.7}); } } W.haz.some(h=>h.dead)&&(W.haz=W.haz.filter(h=>!h.dead)); return n; }
g.breakAt=breakAt;
g.blast=(x,z,r,mobD,heroD,o={})=>{ const k=1+S_().boom; if(!sim()){ FX.burst(x,.6,z,34,'#ff9a3a',{sp:6,up:4,s:.32,l:.5}); FX.burst(x,.6,z,14,'#5a3a2a',{sp:4,up:4,s:.3,l:.8,hard:1}); FX.wave(x,z,r,'#ffb040',.35); FX.glow(x,.8,z,r*2.4,'#ffb040',.25); snd('boom'); FX.kick(.7); } for(const m of W.mobs.slice()) if(m!==o.from&&alive(m)&&at(m.x,m.z,x,z)<r+m.r){ hurtMob(m,mobD*k,{src:'trap',pure:1,col:'#ffb060'}); if(!m.dead) knock(m,m.x-x,m.z-z,11); } if(heroD&&!(o.self&&S_().safe)&&at(H.x,H.z,x,z)<r+.1){ const l=at(H.x,H.z,x,z)||1; g.hurt(heroD,{trap:o.trap,kx:(H.x-x)/l*7,kz:(H.z-z)/l*7}); } breakAt(x,z,r,1); };
function hazards(dt){ const fast=(P.heat|0)>=5?1.35:1; for(const h of W.haz.slice()){ if(h.dead) continue; if(h.fuse){ h.ft+=dt; h.w&&h.w.set(h.ft/h.fuse); if(h.m){ h.m.scale.setScalar(.9+Math.sin(h.ft*40)*.05+h.ft*.3); h.m.material.userData.u.uF.value=.5+.5*Math.sin(h.ft*46); } if(h.ft>=h.fuse){ h.w&&h.w.end(); rmSolid(h); W.haz=W.haz.filter(q=>q!==h); g.blast(h.x,h.z,2.7,hzM()*2.1,17,{trap:1,self:!h.foe}); } continue; }
    if(h.k==='spike'){ h.t+=dt*fast; const c=(h.t+h.ph)%3.6, up=c>2.5&&c<3.45, w=c>1.9&&c<=2.5; if(h.m){ const y=up?Math.min(1,(c-2.5)*16):w?.16+Math.sin(c*60)*.03:Math.max(0,.9-(c)*4); h.m.userData.s.position.y=-.62+y*.62; } if(up&&!h.up){ if(!sim()&&at(h.x,h.z,H.x,H.z)<7) snd('spike',.7); h.done=new Set(); } h.up=up; if(up){ const s=h.s+.12; if(!h.done.has(H)&&Math.abs(H.x-h.x)<s&&Math.abs(H.z-h.z)<s){ if(g.hurt(10,{trap:1})>=0) h.done.add(H); } for(const m of W.mobs.slice()) if(!h.done.has(m)&&alive(m)&&!m.fly&&!m.boss&&Math.abs(m.x-h.x)<s&&Math.abs(m.z-h.z)<s){ h.done.add(m); hurtMob(m,hzM()*(m.elite?.7:1),{src:'trap',pure:1,col:'#ffb060'}); if(!m.dead) g.slow(m,.4,.8); } } }
    else if(h.k==='vent'){ h.t+=dt*fast; const c=(h.t+h.ph)%4.4, L=h.L||(h.L=ray(h.x,h.z,h.ang,h.l)); if(c>2.4&&c<3.1){ if(!h.w0){ h.w0=FX.warn('line',h.x,h.z,{l:L,w:1.1,ang:h.ang,c:'#ffa03a'}); } h.w0.set((c-2.4)/.7); } else if(c>=3.1&&c<4.1){ if(h.w0){ h.w0.end(); h.w0=null; if(!sim()&&at(h.x,h.z,H.x,H.z)<9) snd('wave',.8); } h.hk=(h.hk||0)-dt; const o={x:h.x,z:h.z,l:L,w:1.1,ang:h.ang}; if(!sim()) for(let i=0;i<3;i++) FX.burst(h.x+Math.sin(h.ang)*.3,.55,h.z+Math.cos(h.ang)*.3,1,i?'#ff8a2a':'#ffd45a',{sp:L*3.2,dx:Math.sin(h.ang),dz:Math.cos(h.ang),up:.6,g:0,s:.5,l:.42,dr:1}); if(inLine(o,H.x,H.z,.2)) g.hurt(9,{trap:1}); if(h.hk<=0){ h.hk=.3; for(const m of W.mobs.slice()) if(alive(m)&&inLine(o,m.x,m.z,m.r*.6)) hurtMob(m,hzM()*.4,{src:'trap',pure:1,col:'#ffb060'}); } } }
    if(h.tick) h.tick(h,dt); } }

/* ---------- 掉在地上的 ---------- */
const DI={coin:['coin','#ffd45a',.62],heart:['heart','#ff7a7a',.8],cu:['ore','#e09a5a',.8],ob:['ore','#a593f0',.85],au:['ore','#fff0a0',.95],card:['cards','#c8f0ff',1],shard:['map','#ffe9b0',.95],gold:['gold','#ffe27a',.8]};
g.drop=(k,x,z,n=1)=>{ const o=k==='coin'?n:1, c=k==='coin'?Math.min(4,Math.ceil(n/2)):n; let left=n; for(let i=0;i<c;i++){ const v=k==='coin'?Math.ceil(left/(c-i)):1; left-=v; const a=W.rnd()*6.283, d={k,v,x,z,y:.6,vx:Math.cos(a)*(1.2+W.rnd()*2),vz:Math.sin(a)*(1.2+W.rnd()*2),vy:4+W.rnd()*2,t:0}; if(!sim()){ const q=DI[k]||DI.coin; d.m=V.signSprite(DG.ICON[q[0]]?q[0]:'coin',q[1],q[2]); W.g.add(d.m); if(k!=='coin'){ const h=new (T().Sprite)(V.glowMat(q[1],.5)); h.scale.set(1.5,1.5,1); d.m.add(h); h.position.z=-.01; } } W.drops.push(d); } };
g.dropCard=(k,x,z)=>{ g.drop('card',x,z,1); W.drops[W.drops.length-1].card=k; };
function drops(dt){ const R=1.7+S_().magnet; for(let i=W.drops.length-1;i>=0;i--){ const d=W.drops[i]; d.t+=dt; if(d.y>.35||d.vy>0){ d.vy-=16*dt; d.y+=d.vy*dt; if(d.y<.35){ d.y=.35; d.vy=d.vy<-2?-d.vy*.4:0; } d.x+=d.vx*dt; d.z+=d.vz*dt; d.vx*=1-3*dt; d.vz*=1-3*dt; push(d,.25); } const q=at(d.x,d.z,H.x,H.z); if(d.t>.45&&(q<R||d.go||(W.cleared&&!d.stay&&d.t>.6))){ d.go=1; const s=(7+d.t*5)*dt; if(q<.5||q<s){ take(d); if(d.m) V.free(d.m); W.drops.splice(i,1); continue; } d.x+=(H.x-d.x)/q*s; d.z+=(H.z-d.z)/q*s; d.y=.6; } if(d.m) d.m.position.set(d.x,d.y+(d.go?0:Math.sin(d.t*4)*.05),d.z); } }
function take(d){ if(d.k==='coin'){ g.coin(d.v); snd('coin',.7); } else if(d.k==='heart') g.heal(8); else if(d.k==='card'){ DG.gotCard&&DG.gotCard(d.card); } else if(d.k==='shard') g.shard(1); else { g.mat(d.k,1); snd('pick',.8); if(!sim()) FX.num(H.x,1.9,H.z,DG.MATS[d.k].n+' +1',DG.MATS[d.k].c,1); } }

/* ---------- 主角 ---------- */
const WP=()=>DG.WEAPONS[P.w];
const reach=()=>{ const s=WP().combo[0], a=1+S_().area; return s.kind==='arc'||s.kind==='circle'?s.r*a+.1:s.kind==='line'?s.r*a*(DG.fk('long')?1.35:1):s.kind==='slam'?(s.off+s.r*.8)*a:8.6; };
DG.reach=reach;
function target(R){ const ix=DG.IN.mx, iz=DG.IN.mz, mv=hyp(ix,iz)>.2; let b=null,q=1e9; for(const m of W.mobs){ if(!alive(m)||m.spawn>0||m.inv) continue; const d=at(m.x,m.z,H.x,H.z)-m.r; if(d>R) continue; let s=d; if(mv){ const c=((m.x-H.x)*ix+(m.z-H.z)*iz)/((d+m.r)||1); s-=c*1.1; } if(m===H.tg) s-=.7; if(m.k==='lotus') s-=.6; if(s<q){ q=s; b=m; } } return b; }
function begin(){ const w=WP(), S=S_(), n=w.combo.length; if(H.ct<=0) H.combo=0; const i=H.combo%n, st=w.combo[i]; const tg=target(reach()+1.2); H.tg=tg; const mv=hyp(DG.IN.mx,DG.IN.mz)>.2; let a=H.ang; if(tg) a=Math.atan2(tg.x-H.x,tg.z-H.z); else if(mv) a=Math.atan2(DG.IN.mx,DG.IN.mz); H.ang=a; H.act={k:'atk',i,st,t:0,done:0,a,auto:!DG.IN.atk}; H.gain=0; H.atkN++;
  const sp=st.kind==='shot'||st.kind==='orb'; if(!sp){ const d=tg?at(tg.x,tg.z,H.x,H.z)-tg.r-.5:.6; const L=tg?U.clamp(d-.3,0,i===n-1?1.4:.9):(DG.IN.atk?.35:0); H.lun=L/.12; H.lunT=.12; H.lx=Math.sin(a); H.lz=Math.cos(a); } if(!sim()){ snd(st.kind==='slam'?'heavy':st.kind==='shot'?'shot':st.kind==='orb'?'orb':'swing'); } }
function hitArea(kind,o,mul,x){ let n=0; for(const m of W.mobs.slice()) if(alive(m)){ const h=kind==='arc'?inArc(o,m.x,m.z,m.r):kind==='circle'?at(m.x,m.z,o.x,o.z)<o.r+m.r:inLine(o,m.x,m.z,m.r); if(h){ strike(m,mul,x); n++; } } if(kind==='circle') breakAt(o.x,o.z,o.r); else for(const h of W.haz.slice()) if((h.k==='pot'||h.k==='jar')&&!h.dead&&!h.fuse&&(kind==='arc'?inArc(o,h.x,h.z,h.r):inLine(o,h.x,h.z,h.r))) breakAt(h.x,h.z,.05); return n; }
g.hitArea=hitArea;
function swing(A){ const st=A.st, S=S_(), ar=1+S.area, a=A.a, last=A.i===WP().combo.length-1; H.gain=0; const X=H.x, Z=H.z, col=H.buff.sure?'#ff9a6a':P.wlv>=4?'#fff0a0':'#ffe9b8';
  if(st.kind==='arc'){ const o={x:X,z:Z,r:st.r*ar,ang:a,a:st.a}; hitArea('arc',o,st.m,{knock:st.k}); FX.slash('arc',X,.8,Z,{r:o.r+.25,ang:a,a:st.a+.3,flip:st.flip,c:col,t:.2/(1+S.aspd*.5)}); }
  else if(st.kind==='circle'){ const wh=DG.fk('whirl'), r=st.r*ar*(wh?1.3:1); const go=()=>{ const n=hitArea('circle',{x:H.x,z:H.z,r},st.m*(wh?.8:1),{knock:st.k,heavy:1}); FX.slash('circle',H.x,.75,H.z,{r:r+.2,ang:H.ang,c:col,t:.28}); if(DG.fk('drink')) for(let i=0;i<n;i++) if(g.cap('drink',12)) g.heal(1); return n; }; go(); if(wh) g.later(.16,go); if(DG.fk('crescent')) shot({own:'h',kind:'wave',x:X,z:Z,a,sp:14,r:1.15,l:.6,pierce:99,mul:.9,knock:3}); }
  else if(st.kind==='line'){ const R=st.r*ar*(DG.fk('long')&&P.w==='spear'?1.35:1), wd=st.w*(1+S.area*.5); const go=(mul,h)=>{ const o={x:H.x,z:H.z,ang:H.ang,l:R,w:wd}; hitArea('line',o,mul,{knock:st.k,heavy:h}); FX.slash('line',H.x,.8,H.z,{l:R+.4,w:wd*1.5,ang:H.ang,c:col,t:.18}); if(DG.fk('burst')) g.aoe(H.x+Math.sin(H.ang)*R*.86,H.z+Math.cos(H.ang)*R*.86,1.5,.45,{src:'boon',fx:'boom'}); }; if(last&&DG.fk('flurry')&&P.w==='spear'){ go(st.m*.62); g.later(.1,()=>go(st.m*.62)); g.later(.2,()=>go(st.m*.62,1)); } else go(st.m,last); if(P.w==='dagger'&&DG.fk('fling')) for(const s of [-.16,.16]) shot({own:'h',kind:'dagger',x:X,z:Z,a:a+s,sp:17,r:.28,l:.6,mul:.8,knock:1}); }
  else if(st.kind==='slam'){ const x=X+Math.sin(a)*st.off*ar, z=Z+Math.cos(a)*st.off*ar, r=st.r*ar; hitArea('circle',{x,z,r},st.m,{knock:st.k,fx:X,fz:Z,heavy:1}); if(!sim()){ FX.wave(x,z,r+.2,col,.3); FX.burst(x,.2,z,14,V.TH[W.L.th].fl||'#c99a5a',{sp:4,up:3,s:.2,hard:1}); snd('boom',.6); FX.kick(last?.65:.45); } if(DG.fk('quake')) g.later(.14,()=>{ hitArea('circle',{x,z,r:r*1.65},st.m*.4,{src:'boon'}); if(!sim()) FX.wave(x,z,r*1.7,'#e0b070',.35); }); if(last&&DG.fk('meteor')){ const t=H.tg&&alive(H.tg)?H.tg:null; g.fall(t?t.x:x,t?t.z:z,2.4,1.5,'meteor'); } }
  else if(st.kind==='shot'){ const n=st.n+(DG.fk('twin')?1:0), sp=st.sprd||.12; for(let i=0;i<n;i++) shot({own:'h',kind:'arrow',x:X+Math.sin(a)*.5,z:Z+Math.cos(a)*.5,a:a+(i-(n-1)/2)*(n>1?sp:0),sp:st.sp,r:.26*(1+S.area),l:st.r/st.sp,mul:st.m*(DG.fk('twin')&&n<3?.72:DG.fk('twin')?.85:1),knock:st.k,pierce:DG.fk('through')?2:0,home:DG.fk('hawk')?7:0,boom:last&&DG.fk('boom')?1.7:0}); }
  else if(st.kind==='orb'){ const n=st.n+(DG.fk('double')?1:0), big=DG.fk('big'); for(let i=0;i<n;i++) shot({own:'h',kind:'orb',x:X+Math.sin(a)*.5,z:Z+Math.cos(a)*.5,a:a+(i-(n-1)/2)*(n>1?(st.sprd||.35):0),sp:st.sp,r:(big?.55:.36)*(1+S.area),l:st.r/st.sp,mul:st.m*(DG.fk('double')&&n<3?.72:1),knock:st.k,home:5.5,boom:big?1.6*(1+S.area*.5):0}); if(DG.fk('beam')&&H.atkN%4===0){ const L=ray(X,Z,a,11); hitArea('line',{x:X,z:Z,ang:a,l:L,w:1.3},1.9,{src:'skill'}); FX.beam(X,.9,Z,a,L,.9,'#8ff0d8',.3); snd('charge',.7); } } }
/* 技能 */
function skill(ec){ const S=S_(), w=WP(), k=ec?.5:1, m=w.skill.m*k, ar=(1+S.area)*(1+S.skArea); const tg=target(P.w==='bow'||P.w==='staff'?10:8); let a=H.ang; const mv=hyp(DG.IN.mx,DG.IN.mz)>.25; if(tg) a=Math.atan2(tg.x-H.x,tg.z-H.z); else if(mv) a=Math.atan2(DG.IN.mx,DG.IN.mz); H.ang=a; const X=H.x,Z=H.z;
  if(!ec){ H.sk=H.skM=w.skill.cd*Math.max(.3,1-S.cdr); }
  if(P.w==='khopesh'){ H.act={k:'rush',t:0,l:.3,a,sp:17,hit:new Set(),m,r:1.75*ar}; H.inv=Math.max(H.inv,.42); snd('heavy'); }
  else if(P.w==='spear'){ shot({own:'h',kind:'spear',x:X,z:Z,a,sp:21,r:.85*ar,l:1,back:1,pierce:999,mul:m,src:'skill',knock:3,ghost:1}); if(!ec) H.act={k:'cast',t:0,l:.28,a}; snd('heavy'); }
  else if(P.w==='bow'){ const x=tg?tg.x:X+Math.sin(a)*5, z=tg?tg.z:Z+Math.cos(a)*5, r=2.9*ar; if(!ec) H.act={k:'cast',t:0,l:.3,a}; const wn=FX.warn('circle',x,z,{r,c:'#ffd45a'}); wn.set(.01); for(let i=0;i<6;i++) g.later(.28+i*.17,()=>{ hitArea('circle',{x,z,r},m,{src:'skill',slow:[.3,.6]}); if(!sim()){ snd('shot'); for(let j=0;j<7;j++){ const q=Math.random()*6.28,e=Math.sqrt(Math.random())*r, ax=x+Math.cos(q)*e, az=z+Math.sin(q)*e; FX.bolt(ax,3.6,az-.6,ax,.05,az,'#ffe9b0',.03,.14); FX.burst(ax,.1,az,1,'#ffe9b0',{sp:1}); } } if(i===5) wn.end(); }); }
  else if(P.w==='dagger'){ if(tg){ const b=Math.atan2(tg.x-X,tg.z-Z), nx=tg.x+Math.sin(b)*(tg.r+.7), nz=tg.z+Math.cos(b)*(tg.r+.7), o={x:nx,z:nz}; push(o,.34); if(!sim()){ FX.burst(X,.8,Z,16,'#4a3a6a',{sp:2,s:.3}); FX.slash('line',X,.8,Z,{l:at(X,Z,o.x,o.z),w:1,ang:b,c:'#c7b0ff',t:.25}); } H.x=o.x; H.z=o.z; H.ang=b+PI; H.act={k:'cast',t:0,l:.34,a:H.ang}; H.inv=Math.max(H.inv,.4); for(let i=0;i<3;i++) g.later(.03+i*.085,()=>{ hitArea('circle',{x:tg.x,z:tg.z,r:1.25*ar},m,{src:'skill'}); FX.slash('arc',H.x,.8,H.z,{r:2.2*ar,ang:H.ang,a:2,flip:i%2,c:'#e0d0ff',t:.14}); }); } else { H.act={k:'rush',t:0,l:.16,a,sp:20,hit:new Set(),m,r:1.2*ar}; } snd('swing'); }
  else if(P.w==='hammer'){ if(!ec) H.act={k:'cast',t:0,l:.5,a,heavy:1}; g.later(ec?.35:.22,()=>{ const L=7.6*Math.min(1.4,ar), wd=2.3*ar; hitArea('line',{x:H.x,z:H.z,ang:a,l:L,w:wd},m,{src:'skill',stun:1.2,knock:3}); if(!sim()){ snd('boom'); FX.kick(.8); for(let i=1;i<8;i++) g.later(i*.03,()=>{ const x=X+Math.sin(a)*i*L/7.5, z=Z+Math.cos(a)*i*L/7.5; FX.burst(x,.1,z,8,'#d9a860',{sp:2.4,up:5,s:.24,hard:1}); FX.glow(x,.3,z,2,'#ffb040',.3); }); } }); }
  else { const x=tg?tg.x:X+Math.sin(a)*5, z=tg?tg.z:Z+Math.cos(a)*5, r=2.7*ar; if(!ec) H.act={k:'cast',t:0,l:.4,a}; const wn=FX.warn('circle',x,z,{r,c:'#ffd45a'}); snd('charge'); W.tele.push({t:0,d:.5,w:wn,o:{},f:()=>{ hitArea('circle',{x,z,r},m,{src:'skill',knock:5}); if(!sim()){ FX.burst(x,.4,z,34,'#ffb03a',{sp:6,up:5,s:.3}); FX.wave(x,z,r*1.15,'#ffd45a',.4); FX.glow(x,1,z,r*2.6,'#ffcf5a',.35); snd('boom'); FX.kick(.7); } zone({x,z,r:r*.85,l:3,own:'h',mul:.3*k*(1+S.skill),tick:.4,kind:'sun',src:'boon2'}); }}); if(!sim()) FX.bolt(x+2,9,z-2,x,.2,z,'#ffcf5a',.3,.5); }
  if(!ec){ run('skill',{g,x:H.x,z:H.z}); if(S.echo&&W.rnd()<S.echo) g.later(.45,()=>{ if(!H.dead) skill(1); }); } }
/* 大招：開天見日 */
function ult(){ H.en=0; H.ultT=.62; H.act={k:'ult',t:0,l:.62,a:H.ang}; g.clearShots(); snd('charge'); if(!sim()) FX.wave(H.x,H.z,3,'#ffd45a',.4); g.later(.34,()=>{ const r=8*(1+S_().area*.5); hitArea('circle',{x:H.x,z:H.z,r},5.2,{src:'ult',knock:9}); g.clearShots(); if(!sim()){ FX.wave(H.x,H.z,r,'#ffe27a',.55); FX.wave(H.x,H.z,r*.6,'#fff6d0',.4); FX.burst(H.x,1,H.z,60,'#ffd45a',{sp:9,up:5,s:.32,l:.8}); FX.glow(H.x,1.4,H.z,12,'#ffd45a',.5); snd('boom'); snd('level'); FX.kick(1); FX.hold(.09); DG.buzz(60); } run('ult',{g,x:H.x,z:H.z}); }); }
DG.ultGo=ult;

DG.heroStep=dt=>{ const I=DG.IN, S=S_(); H.t+=dt; for(const k of ['inv','sk','ct','slowT','hurtT','ultT']) if(H[k]>0) H[k]-=dt; if(H.qt>0&&(H.qt-=dt)<=0) H.qs=0; let bf=0; for(const k in H.buff){ const b=H.buff[k]; if((b.t-=dt)<=0){ if(k==='sure'&&b.used==null&&b.t>-9){} delete H.buff[k]; if(b.stat) bf=1; } } if(bf) DG.restat();
  if(H.dead){ H.deadT+=dt; return; }
  if(H.dashN<H.dashMax&&(H.dashCd-=dt)<=0){ H.dashN++; H.dashCd=.85; }
  const mvx=I.mx, mvz=I.mz, mv=hyp(mvx,mvz); H.warn=0; if(mv>.3) for(const t of W.tele) if(!t.mine&&!t.dead&&(t.k==='circle'?at(H.x,H.z,t.o.x,t.o.z)<t.o.r+.3:t.k==='arc'?inArc(t.o,H.x,H.z,.35):inLine(t.o,H.x,H.z,.35))){ H.warn=1; break; } H.vx*=Math.exp(-9*dt); H.vz*=Math.exp(-9*dt); if(hyp(H.vx,H.vz)>.1){ H.x+=H.vx*dt; H.z+=H.vz*dt; }
  /* 翻滾 */
  if(!DG.frozen&&I.take('dash')&&H.dashN>0&&H.dash<=0&&H.ultT<=0){ H.dashN--; if(H.dashCd<=0||H.dashN===H.dashMax-1) H.dashCd=.85; H.dash=.21; H.da=mv>.15?Math.atan2(mvx,mvz):H.ang; H.ang=H.da; H.act=null; H.lunT=0; H.trails=[]; H.inv=Math.max(H.inv,.27); snd('dash'); if(!sim()) FX.burst(H.x,.2,H.z,8,'#f0d8a8',{sp:1.6,s:.22}); run('dash',{g,x:H.x,z:H.z}); breakAt(H.x,H.z,.35); }
  if(H.dash>0){ const d=Math.min(dt,H.dash), s=15.5; H.x+=Math.sin(H.da)*s*d; H.z+=Math.cos(H.da)*s*d; H.dash-=dt; H.mv=1; push(H,.34); breakAt(H.x,H.z,.2); for(const t of H.trails) for(const m of W.mobs.slice()) if(alive(m)&&!t.hit.has(m)&&at(m.x,m.z,H.x,H.z)<(t.o.r||1.2)+m.r){ t.hit.add(m); strike(m,t.mul,{src:'boon',slow:t.o.slow,knock:t.o.knock}); if(!sim()) fxAt(t.o.fx,m.x,m.z,1); } if(H.dash<=0){ run('dashEnd',{g,x:H.x,z:H.z}); H.ct=.6; } return; }
  if(!DG.frozen&&W.on&&I.take('ult')&&H.en>=100&&H.ultT<=0) ult();
  if(!DG.frozen&&I.take('skill')){ if(H.sk<=0&&H.ultT<=0) skill(); else if(!sim()&&H.sk>.35) snd('no',.5); }
  let k=1; const A=H.act; const aspd=(1+S.aspd+(DG.fk('quick')?H.qs*.03:0));
  if(A){ if(A.k==='atk'){ A.t+=dt*aspd; const st=A.st; if(H.lunT>0){ H.lunT-=dt; H.x+=H.lx*H.lun*dt; H.z+=H.lz*H.lun*dt; } if(!A.done&&A.t>=st.at){ A.done=1; if(H.tg&&alive(H.tg)&&(st.kind==='shot'||st.kind==='orb')){ A.a=H.ang=Math.atan2(H.tg.x-H.x,H.tg.z-H.z); } swing(A); } k=A.auto?(st.kind==='shot'||st.kind==='orb'?.84:.74):st.kind==='shot'||st.kind==='orb'?.7:.55; if(A.auto&&mv>.3&&H.warn){ k=1; if(!A.done){ H.act=null; H.ct=.75; } } if(H.act&&A.t>=st.t){ H.act=null; H.combo=(A.i+1)%WP().combo.length; H.ct=.75; } }
    else if(A.k==='rush'){ A.t+=dt; H.x+=Math.sin(A.a)*A.sp*dt; H.z+=Math.cos(A.a)*A.sp*dt; push(H,.34); for(const m of W.mobs.slice()) if(alive(m)&&!A.hit.has(m)&&at(m.x,m.z,H.x,H.z)<A.r+m.r){ A.hit.add(m); strike(m,A.m,{src:'skill',knock:4}); } breakAt(H.x,H.z,1); if(A.t>=A.l&&P.w==='khopesh'){ H.combo=2; H.ct=1.1; } if(!sim()&&(A.f=(A.f||0)-dt)<=0){ A.f=.07; FX.slash('circle',H.x,.75,H.z,{r:A.r+.4,ang:A.t*20,c:'#ffd98a',t:.22}); } k=0; if(A.t>=A.l) H.act=null; }
    else { A.t+=dt; k=A.k==='ult'?0:.3; if(A.t>=A.l) H.act=null; } }
  const fz=DG.frozen; const sp=5.1*(1+S.speed)*(H.slowT>0?.55:1)*k*(P.w==='dagger'?1.05:1); if(mv>.12&&!fz){ H.x+=mvx*sp*dt; H.z+=mvz*sp*dt; H.mv=U.lerp(H.mv,mv*Math.min(1,k+.25),.25); if(!H.act) H.ang=U.ang(H.ang,Math.atan2(mvx,mvz),1-Math.exp(-16*dt)); } else H.mv=U.lerp(H.mv,0,.2); push(H,.34);
  if(!H.act&&!fz&&H.ultT<=0){ const want=I.atk||(DG.SV.opt.auto&&W.on&&!H.warn&&target(reach()*.96)); if(want) begin(); }
  if(DG.fk('orbit')&&W.on){ H.orb+=dt*3.2; H.ok=(H.ok||0)-dt; for(let i=0;i<2;i++){ const x=H.x+Math.cos(H.orb+i*PI)*2.1, z=H.z+Math.sin(H.orb+i*PI)*2.1; for(const m of W.mobs.slice()) if(alive(m)&&(m.obt||0)<W.t&&at(m.x,m.z,x,z)<.5+m.r){ m.obt=W.t+.5; strike(m,.5,{src:'boon'}); } } } };

function fxAt(k,x,z,r){ if(!k) return; if(k==='wave'||k==='bigwave'||k==='splash'){ FX.wave(x,z,r,'#63cdea',k==='bigwave'?.5:.32); FX.ring(x,z,r,k==='bigwave'?26:10,'#9fe8f8',{y:.25,up:2,g:6}); snd('wave',k==='bigwave'?1:.5); } else if(k==='claw'){ for(let i=-1;i<2;i++) FX.bolt(x-.7+i*.32,1.5,z-.3,x+.4+i*.32,.3,z+.4,'#ffb84a',.06,.2); FX.burst(x,.8,z,5,'#ffb84a',{sp:3}); snd('swing',.8); } else if(k==='tiger'){ FX.wave(x,z,r,'#f5ac3d',.35); FX.burst(x,.8,z,20,'#f5ac3d',{sp:5,up:3,s:.26}); snd('roar',.35); FX.kick(.4); } else if(k==='thread'){ FX.bolt(H.x,.9,H.z,x,.9,z,'#ff86b6',.04,.3); FX.burst(x,.9,z,6,'#ff86b6',{sp:2}); } else if(k==='ink'){ FX.wave(x,z,r,'#97a7ff',.35); FX.burst(x,.7,z,16,'#5a6ae0',{sp:3.4,s:.24,hard:1}); snd('ink'); } else if(k==='gold'){ FX.burst(x,.8,z,14,'#ffd658',{sp:4,up:4,s:.17,hard:1}); FX.wave(x,z,r,'#ffd658',.28); snd('coin'); } else if(k==='spark'){ FX.wave(x,z,r,'#c7b0ff',.3); for(let i=0;i<5;i++){ const a=i*1.256; FX.bolt(x,.5,z,x+Math.cos(a)*r,.3,z+Math.sin(a)*r,'#d8c8ff',.05,.2); } snd('thunder',.5); } else if(k==='thorn'){ FX.wave(x,z,r,'#8be06a',.3); FX.burst(x,.7,z,18,'#8be06a',{sp:6,up:1.4,s:.14}); } else { FX.wave(x,z,r,'#ffb040',.3); FX.burst(x,.5,z,k==='rock'?20:12,k==='rock'?'#a88868':'#ffb040',{sp:4.4,up:3.4,s:.22,hard:k==='rock'}); snd('boom',k==='rock'?.7:.45); FX.kick(.3); } }
g.fxAt=fxAt;

/* ---------- 每一格 ---------- */
DG.step=dt=>{ if(!W) return; W.t+=dt; for(let i=W.late.length-1;i>=0;i--){ const l=W.late[i]; if((l.t-=dt)<=0){ W.late.splice(i,1); l.f(); if(!W) return; } }
  if(!W.cleared&&!W.L.camp) DG.hook('tick',{dt}); DG.heroStep(dt); if(!W) return; DG.mobsStep(dt); if(!W) return; shots(dt); zones(dt); teles(dt); hazards(dt); drops(dt); for(const p of W.props) p.tick&&p.tick(p,dt); };
/* 開打／下一波／清完 */
DG.go=()=>{ if(W.L.boss){ W.on=true; DG.boss(W.L.boss); } else if(W.waves.length){ W.on=true; wave(); } else W.cleared=1; };
function wave(){ const L=W.waves.shift(); W.wn++; W.wt=0; if(!L) return; L.forEach((q,i)=>{ const o=q.x!=null?q:spotFar(); g.later(i*.07,()=>{ if(W) DG.spawn(q.k,o.x,o.z,{elite:q.e}); }); }); W.pendN=L.length; g.later(L.length*.07+.1,()=>{ if(W) W.pendN=0; }); }
const spotFar=()=>{ for(let i=0;i<30;i++){ const s=spot(0,0,.8); if(at(s.x,s.z,H.x,H.z)>4.2) return s; } return spot(0,0,.8); };
g.spotFar=spotFar;
DG.boulder=(h,dt)=>{ h.n=(h.n==null?1.2:h.n)-dt; if(h.n>0) return; h.n=2.9; const x=[-2.4,0,2.4][(W.rnd()*3)|0], L=g.ray(x,h.z,0,40); const w=FX.warn('line',x,h.z,{l:L,w:1.5,ang:0}); W.tele.push({t:0,d:.95,w,mine:1,f:()=>shot({own:'m',kind:'stone',x,z:h.z,a:0,sp:7.4,r:.72,l:3.4,dmg:13,trap:1,keep:1,push:1,ghost:0})}); };
DG.waves=dt=>{ if(!W.on||W.cleared||W.L.boss||W.hold>W.t) return; W.wt+=dt; const n=W.mobs.filter(m=>!m.dead).length; if(W.pendN>0) return; if(W.waves.length&&(n===0||(n<=2&&W.wt>5)||W.wt>16)) wave(); else if(!W.waves.length&&n===0&&W.wt>.4) DG.cleared(); };
DG.cleared=()=>{ if(W.cleared) return; W.cleared=1; W.on=false; g.clearShots(); for(const z of W.zones) if(z.own==='m') z.l=Math.min(z.l,z.t+.4); for(const t of W.tele) if(!t.mine){ t.dead=1; t.w.end(); } if(W.fight&&P.room&&P.room.t!=='trial'){ DG.hook('clear'); const l=(DG.SV.tal.heal|0); if(l&&!P.pure) g.heal(l); } snd('clear'); DG.onClear&&DG.onClear(); };
})();
