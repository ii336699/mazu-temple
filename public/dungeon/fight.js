/* 沙漠地下城：戰鬥。主角自動射擊、法術、打擊、狀態、機關、掉落。怪物的腦袋在 mobs.js。第二版（12/25）：全部遠距離，沒有近戰。
   DG.sim=true 時完全不碰畫面，給機器人跑平衡用。 */
(function(){
'use strict';
const DG=window.DG, U=DG.U, FX=DG.FX, V=DG.V, AU=DG.AU, PI=Math.PI, hyp=Math.hypot;
let W=null, P=null, H=null; const g=DG.G={};
for(const [k,get,set] of [['W',()=>W,v=>{W=v;}],['P',()=>P,v=>{P=v;}],['H',()=>H,v=>{H=v;}]]) Object.defineProperty(DG,k,{get,set,configurable:true});
const sim=()=>DG.sim, snd=(k,m)=>{ if(!DG.sim) AU.play(k,m); };
const T=()=>DG.T;

/* ---------- 數值 ---------- */
/* bul 子彈傷害、atk 全部傷害、spell 法術傷害；…B 結尾的是「子彈打中會怎樣」 */
const KEYS=['hp','atk','bul','spell','spCd','crit','cdmg','aspd','moveAspd','speed','lowSpeed','shots','around','back','side','pierce','bounce','homeB','size','range','bsp','boomB','slowB','burnB','chainN','chainM','splitN','stunB','linkB','twice','knock','wall','elite','burnDmg','def','shotDef','fullAtk','halfAtk','shAtk','crowd','stand','far','close','dodge','trap','boom','safe','magnet','heart','coin','shop','dash','ult','heal','oasis','noOasis','hunt','forge','echo','pick','mobHp','orbN','orbR'];
const HOOK=['hit','dash','dashEnd','kill','hurt','room','clear','tick','guard','floor','boon','pick','spend'];
DG.boonV=b=>{ const B=DG.BOONS[b.id]; return B.v[U.clamp((b.lv||1)-1,0,B.mx-1)]; };
DG.restat=()=>{ const s={}; for(const k of KEYS) s[k]=0; const add=o=>{ if(o) for(const k in o) s[k]=k==='chainM'?Math.max(s[k],o[k]):(s[k]||0)+o[k]; }; const hk={}, cs=[], nth=[]; let orb=null; for(const k of HOOK) hk[k]=[];
  const SV=DG.SV, W0=DG.WEAPONS[P.w];
  for(const t of DG.TALENT){ const l=(SV.tal[t.k]|0); if(l&&t.stat&&!P.pure) add(t.stat(l)); }
  add(W0.s); for(let i=0;i<P.up.length;i++) add(W0.up[i][P.up[i]].s);
  const put=(Q,v,b)=>{ if(Q.stat) add(Q.stat(v,b,P)); for(const k of HOOK) if(Q[k]) hk[k].push({f:Q[k],v,b}); if(Q.cast) cs.push({f:Q.cast,cd:Q.cd,v,b}); if(Q.nth) nth.push(Q.nth); if(Q.orbit) orb=v; };
  for(const b of P.boons) put(DG.BOONS[b.id],DG.boonV(b),b);
  for(const q of P.relics) put(DG.RELICS[q.id],1,q);
  add(P.extra); if(H) for(const k in H.buff) if(H.buff[k].stat) add(H.buff[k].stat);
  s.crit+=.05; const old=P.maxHp; P.maxHp=Math.max(30,Math.round(100+s.hp+(P.hpAdd||0))); if(old&&P.maxHp>old) P.hp+=P.maxHp-old; P.hp=Math.min(P.hp,P.maxHp);
  s.orb=orb||s.orbN?{n:(orb?orb[0]:0)+s.orbN,m:orb?Math.max(orb[1],s.orbN?1:0):1,k:1+s.orbR}:null; DG.ST=s; DG.HK=hk; DG.CASTS=cs; DG.NTH=nth; if(H) H.dashMax=1+Math.max(0,s.dash); };
g.restat=DG.restat;
const run=(k,c)=>{ const L=DG.HK[k]; if(!L.length) return c; const was=c.b; for(const h of L.slice()){ c.b=h.b; h.f(c,h.v,c.dt); } c.b=was; return c; };
DG.hook=(k,c={})=>{ c.g=g; if(H){ if(c.x==null) c.x=H.x; if(c.z==null) c.z=H.z; } return run(k,c); };
const allK=()=>{ const S=DG.ST; let a=1+S.atk; if(P.hp>=P.maxHp*.8) a+=S.fullAtk; if(P.hp<P.maxHp*.5) a+=S.halfAtk; if(H&&H.sh>0) a+=S.shAtk; if(H&&S.stand&&H.still>.2) a+=S.stand; if(S.crowd&&W&&W.mobs.length>=5) a+=S.crowd; return Math.max(.2,a); };
/* 一顆子彈的傷害／法術的基本傷害 */
const pow=DG.pow=()=>DG.WEAPONS[P.w].atk*(1+DG.WUP*P.wlv)*allK()*Math.max(.2,1+DG.ST.bul);
const spow=DG.spow=()=>DG.SPELL*(1+DG.WUP*.6*P.wlv)*allK()*(1+DG.ST.spell);
g.snd=snd;

/* ---------- 房間和碰撞 ---------- */
DG.world=()=>W;
function push(o,r,fly){ let hit=0; const hx=W.hx-r, hz=W.hz-r; if(o.x>hx){ o.x=hx; hit=1; } else if(o.x<-hx){ o.x=-hx; hit=1; } if(o.z>hz){ o.z=hz; hit=1; } else if(o.z<-hz){ o.z=-hz; hit=1; } 
  /* 會飛的只被牆角擋住 */ for(const b of W.solid){ if(fly&&(b.k||b.r)) continue; if(b.r){ const dx=o.x-b.x, dz=o.z-b.z, d=hyp(dx,dz), q=b.r+r; if(d<q){ const k=d>1e-4?q/d:1; o.x=b.x+(d>1e-4?dx*k:q); o.z=b.z+dz*k; hit=2; } } else { const cx=U.clamp(o.x,b.x-b.w/2,b.x+b.w/2), cz=U.clamp(o.z,b.z-b.d/2,b.z+b.d/2), dx=o.x-cx, dz=o.z-cz, d=hyp(dx,dz); if(d<r){ if(d>1e-4){ o.x=cx+dx/d*r; o.z=cz+dz/d*r; } else { const l=o.x-(b.x-b.w/2), rr=b.x+b.w/2-o.x, t=o.z-(b.z-b.d/2), u=b.z+b.d/2-o.z, m=Math.min(l,rr,t,u); if(m===l) o.x=b.x-b.w/2-r; else if(m===rr) o.x=b.x+b.w/2+r; else if(m===t) o.z=b.z-b.d/2-r; else o.z=b.z+b.d/2+r; } hit=2; } } } return hit; }
const blocked=(x,z,r=.1)=>{ if(Math.abs(x)>W.hx-r||Math.abs(z)>W.hz-r) return true; for(const b of W.solid){ if(b.r){ if(hyp(x-b.x,z-b.z)<b.r+r) return true; } else if(Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r) return true; } return false; };
const ray=(x,z,a,L)=>{ let l=.4; for(;l<L;l+=.25) if(blocked(x+Math.sin(a)*l,z+Math.cos(a)*l,.05)) break; return Math.min(L,l); };
const spot=(x,z,r=1,near=0)=>{ for(let i=0;i<40;i++){ const a=W.rnd()*6.283, d=near?near*(.4+W.rnd()*.8):0; const X=near?x+Math.cos(a)*d:(W.rnd()*2-1)*(W.hx-1.2), Z=near?z+Math.sin(a)*d:(W.rnd()*2-1)*(W.hz-1.2); if(!blocked(X,Z,r)) return {x:X,z:Z}; } return {x:U.clamp(x,-W.hx+1,W.hx-1),z:U.clamp(z,-W.hz+1,W.hz-1)}; };
Object.assign(g,{push,blocked,ray,spot});
const at=(x,z,A,B)=>hyp(x-A,z-B);

DG.enter=(L,run_)=>{ P=DG.P=run_; P.up=P.up||[]; const floor=L.floor||0; if(W) DG.leaveRoom();
  W=DG.W={L,hx:L.hx,hz:L.hz,floor,mobs:[],shots:[],zones:[],tele:[],late:[],drops:[],haz:[],solid:[],t:0,on:false,kills:0,rnd:U.rng((L.seed||1)*7919+13),icd:{},cap:{},waves:(L.waves||[]).slice(),wn:0,wt:0,dmg:0,took:0,ally:[],props:[],use:[]};
  for(const o of L.obs||[]) W.solid.push(o); for(const c of L.cor||[]) W.solid.push({x:c[0],z:c[1],w:c[2],d:c[3]});
  const s=L.start||{x:0,z:L.hz-1.6,ang:PI}; H=DG.H={x:s.x,z:s.z,ang:s.ang==null?PI:s.ang,face:PI,vx:0,vz:0,mv:0,still:0,sh:0,inv:0,dash:0,dashN:1,dashMax:1,dashCd:0,en:P.en||0,ft:.3,vn:P.vn|0,rec:0,act:null,buff:{},t:0,cubT:0,hurtT:0,ultT:0,dead:0,orb:0,bub:P.bub|0};
  DG.restat(); H.dashN=H.dashMax; DG.PEND=null;
  if(!sim()){ W.g=new (T().Group)(); DG.scene.add(W.g); FX.init(W.g); if(DG.V.room&&!L.camp){ W.room=V.room(L,DG.phone); W.g.add(W.room); W.fires=(W.room.userData.fires||[]).map(f=>{ const o=V.fire(V.TH[L.th].tor); o.position.set(f[0],f[1],f[2]); W.g.add(o); return o; }); } }
  for(const h of L.haz||[]) addHaz(h);
  W.fight=!!(L.waves&&L.waves.length)||!!L.boss; if(W.fight&&!L.done) DG.hook('room'); };
DG.leaveRoom=()=>{ if(!W) return; if(P&&H){ P.en=H.en; P.bub=H.bub; P.vn=H.vn; } if(!sim()){ for(const m of W.mobs) m.rig&&m.rig.dispose(); FX.free(); V.free(W.g); } W=DG.W=null; };

/* ---------- 找人 ---------- */
const alive=m=>!m.dead&&!m.hid;
g.d2=(m,x,z)=>(m.x-x)**2+(m.z-z)**2;
g.nearest=(x,z,r,n)=>W.mobs.filter(m=>alive(m)&&at(m.x,m.z,x,z)<r+m.r).sort((a,b)=>g.d2(a,x,z)-g.d2(b,x,z)).slice(0,n);
g.near=(x,z,r)=>{ let b=null, q=1e9; for(const m of W.mobs) if(alive(m)){ const d=at(m.x,m.z,x,z)-m.r; if(d<r&&d<q){ q=d; b=m; } } return b; };
g.randMobs=n=>{ const l=W?W.mobs.filter(m=>alive(m)&&at(m.x,m.z,H.x,H.z)<14):[]; return U.shuffle(l,W.rnd).slice(0,n); };
g.crowdMob=()=>{ let b=null,q=0; for(const m of W.mobs) if(alive(m)&&at(m.x,m.z,H.x,H.z)<13){ let n=1; for(const e of W.mobs) if(e!==m&&alive(e)&&at(e.x,e.z,m.x,m.z)<3) n++; if(n>q){ q=n; b=m; } } return b; };
g.anyMob=()=>{ const l=W?W.mobs.filter(alive):[]; return l.length?l[(W.rnd()*l.length)|0]:null; };
g.each=f=>{ for(const m of W.mobs.slice()) if(alive(m)) f(m); };
g.rnd=()=>W?W.rnd():Math.random();
g.icd=(k,s)=>{ if((W.icd[k]||0)>W.t) return false; W.icd[k]=W.t+s; return true; };
g.cap=(k,n)=>{ const c=W.cap[k]|0; if(c>=n) return false; W.cap[k]=c+1; return true; };
g.has=id=>P.boons.some(b=>b.id===id)||P.relics.some(r=>r.id===id);
g.later=(s,f)=>{ if(W) W.late.push({t:s,f}); };
g.buff=(k,s,o)=>{ H.buff[k]=Object.assign({t:s},o); if(o&&o.stat) DG.restat(); };
g.maxHp=n=>{ P.hpAdd=(P.hpAdd||0)+n; DG.restat(); };
g.mat=(k,n)=>{ P.mat.cu=(P.mat.cu|0)+n; };
g.then=k=>{ (P.pend=P.pend||[]).push(k); };
g.weaponUp=()=>{ P.wlv=Math.min(5,P.wlv+1); if(P.wlv===2||P.wlv===4) g.then('branch'); DG.restat(); };
Object.defineProperty(g,'P',{get:()=>P}); Object.defineProperty(g,'H',{get:()=>H}); Object.defineProperty(g,'W',{get:()=>W});
g.heal=(n,raw)=>{ if(P.hp<=0||n<=0) return 0; const S=DG.ST, k=raw?n:n*(1+S.heal), a=Math.min(P.maxHp-P.hp,k); P.hp+=a; if(a>=1&&H&&!sim()){ FX.num(H.x,1.9,H.z,'+'+Math.round(a),'#8df0a0',0); FX.burst(H.x,.6,H.z,6,'#8df0a0',{sp:.8,up:2.2,g:0,s:.14}); snd('heal'); } return a; };
g.hurtRaw=n=>{ P.hp=Math.max(1,P.hp-n); };
g.shield=(n,max)=>{ if(!H) return; const c=max?Math.max(max,H.sh):Math.max(60,H.sh); H.sh=Math.min(c,H.sh+n); if(!sim()){ snd('shield'); FX.wave(H.x,H.z,1.2,'#8fe0ff',.35); } };
g.coin=(n)=>{ let k=n; if(n>0){ const q=n*(1+DG.ST.coin)+(P.cf||0); k=Math.floor(q+1e-6); P.cf=q-k; } P.coin=Math.max(0,P.coin+k); if(n>0) P.got=(P.got|0)+k; if(P.boons.some(b=>b.id==='rich')) DG.restat(); return k; };

/* ---------- 打人 ---------- */
const S_=()=>DG.ST;
function hurtMob(m,d,o={}){ if(m.dead||m.hid||m.inv||!(d>0)) return 0; const S=S_(); let k=1;
  if(m.boss||m.elite) k+=S.elite; if(m.burnT>0) k+=S.burnDmg; if(m.weak>0) k*=1.35; if(m.lock) k*=.12;
  let blk=0; if(m.front>0&&!o.pure&&o.fx!=null&&m.stunT<=0){ const a=Math.atan2(o.fx-m.x,o.fz-m.z); if(Math.abs(U.dang(m.ang,a))<1.15){ k*=.3; blk=1; } }
  d*=k*(.94+W.rnd()*.12); if(m.gs>0){ const q=Math.min(m.gs,d); m.gs-=q; d-=q; m.gsT=6; if(m.gs<=0){ m.gs=0; if(!sim()){ FX.wave(m.x,m.z,1.6,'#8fe0ff'); snd('glass'); } } if(d<=0){ if(!sim()) FX.num(m.x,m.top,m.z,Math.round(q),'#a8e6ff',0); return 0; } }
  m.hp-=d; W.dmg+=d; m.flash=1; if(!sim()){ { const cl=o.crit?1:0, q=m.nm&&m.nm[cl]; /* 連續打中就加在同一個數字上，不會滿天都是字 */ if(q&&q.t<.2&&q.hits<9){ q.sum+=d; q.hits++; q.s=String(Math.round(q.sum)); q.t=Math.min(q.t,.06); q.b=q.sum>90?2:q.b; } else { const z=FX.num(m.x,m.top+.1,m.z,Math.max(1,Math.round(d)),blk?'#b8b0a8':o.crit?'#ffd84a':o.col||(o.src==='atk'?'#fff6e4':'#ffe08a'),o.crit?1:d>90?2:0); if(z){ z.sum=d; z.hits=1; (m.nm=m.nm||[])[cl]=z; } } } if(blk){ snd('spike',.5); FX.burst(m.x,.9,m.z,4,'#ffe9b0',{sp:3,s:.1,l:.25}); } }
  if(m.link>0&&!o.n){ const q=d*m.linkS; for(const e of W.mobs.slice()) if(e!==m&&e.link>0&&alive(e)) hurtMob(e,q,{n:1,src:'link',col:'#ffb0cf'}); }
  if(m.boss&&m.onHurt) m.onHurt(m); if(m.hp<=0) kill(m,o); return d; }
function kill(m,o={}){ if(m.dead) return; if(m.k==='jar'&&!m.blown){ m.hp=1; m.blown=1; m.inv=1; m.s='fuse'; m.st=0; m.fuse=.42; return; } m.dead=1; m.dt=0; W.kills++; P.kills=(P.kills|0)+1; const c={g,m,x:H.x,z:H.z}; if(!o.quiet) run('kill',c); H.en=Math.min(100,H.en+(m.boss?0:m.elite?9:2.1)*(1+S_().ult));
  DG.SV.dex.m[m.k]=(DG.SV.dex.m[m.k]|0)+1; if(!sim()){ const cc=V.MC[m.k]||'#ffcf7a'; FX.burst(m.x,.6,m.z,m.boss?46:m.elite?24:12,cc,{sp:m.boss?6:3.6,up:3,s:.2,l:.6,hard:1}); FX.burst(m.x,.5,m.z,8,'#ffe9b0',{sp:2,up:2,g:2}); snd('kill'); if(m.elite){ FX.kick(.6); FX.hold(.09); } }
  DG.onKill&&DG.onKill(m,o); }
g.kill=kill;
/* 來源 src：atk 子彈、spell 法術、ult 大招、trap 機關 */
function strike(m,mul,o={}){ if(!m||m.dead||m.hid||m.inv) return 0; const S=S_(), src=o.src||'spell', bu=src==='atk', c={g,m,crit:false,x:H.x,z:H.z}; let k=mul;
  if(bu){ if(S.far||S.close){ const d=at(m.x,m.z,H.x,H.z); k*=1+S.far*U.sat((d-2.5)/6)+(d<3.2+m.r?S.close:0); } if(W.rnd()<S.crit){ c.crit=true; k*=2+S.cdmg; } }
  const base=src==='ult'?Math.max(pow(),spow()):bu?pow():spow(), d=hurtMob(m,base*k,{src,crit:c.crit,fx:o.fx==null?H.x:o.fx,fz:o.fz==null?H.z:o.fz});
  if(!m.dead){ if(o.slow) g.slow(m,o.slow[0],o.slow[1]); if(o.stun) g.stun(m,o.stun); if(o.burn) g.burn(m,o.burn,3); if(o.knock) knock(m,o.kx==null?m.x-(o.fx==null?H.x:o.fx):o.kx,o.kz==null?m.z-(o.fz==null?H.z:o.fz):o.kz,o.knock); }
  if(bu){ if(W.t>(W.enT||0)){ W.enT=W.t+.12; H.en=Math.min(100,H.en+.55*(1+S.ult)); } if(!o.tiny){ if(!m.dead){ if(S.slowB) g.slow(m,Math.min(.7,S.slowB),1.7); if(S.burnB) g.burn(m,S.burnB,3); if(S.stunB&&W.rnd()<S.stunB) g.stun(m,.7); if(S.linkB) g.link(m,4,Math.min(.8,S.linkB)); } if(S.chainN&&g.icd('chain',.09)) g.chain(m,S.chainN,S.chainM*mul,'atk2'); }
    run('hit',c); if(!sim()){ snd(c.crit?'crit':'hit',.55); FX.burst(m.x,.8,m.z,c.crit?7:3,c.crit?'#ffd84a':'#fff0cf',{sp:3.6,up:1.4,s:.12,l:.24}); if(c.crit) FX.kick(.14); } }
  return d; }
g.strike=strike; g.hurtMob=hurtMob;
function knock(m,dx,dz,k){ if(m.boss||m.heavy) k*=m.boss?0:.25; if(m.k==='golem') k*=.3; if(k<.3) return; const l=hyp(dx,dz)||1; m.kx=(m.kx||0)*.3+dx/l*k; m.kz=(m.kz||0)*.3+dz/l*k; m.kw=0; if(k>5&&!m.elite&&m.s==='wind'&&!m.steady){ m.s='rest'; m.st=0; m.rest=.5; endTele(m); } }
g.knock=knock;
g.aoe=(x,z,r,mul,o={})=>{ let n=0; for(const m of W.mobs.slice()) if(alive(m)&&at(m.x,m.z,x,z)<r+m.r){ if(o.src==='atk2') hurtMob(m,pow()*mul,{src:'spell',fx:x,fz:z}); else strike(m,mul,{src:'spell',fx:x,fz:z,slow:o.slow,stun:o.stun,knock:o.knock,burn:o.burn}); n++; } breakAt(x,z,r); if(!sim()) fxAt(o.fx,x,z,r); return n; };
g.slow=(m,k,t)=>{ if(m.boss) k*=.5; m.slowT=Math.max(m.slowT||0,t); m.slowK=Math.max(m.slowT>0?m.slowK||0:0,k); };
g.stun=(m,t)=>{ if(m.boss){ g.slow(m,.4,t*.7); return; } if(m.elite) t*=.55; m.stunT=Math.max(m.stunT||0,t); if(m.s==='wind'||m.s==='strike'){ m.s='rest'; m.st=0; m.rest=.3; } endTele(m); };
g.burn=(m,mul,t)=>{ m.burnT=Math.max(m.burnT||0,t); m.burnM=Math.max(m.burnM||0,mul); };
g.poison=(m,mul,t)=>{ m.poiT=t; m.poiN=Math.min(6,(m.poiT>0?m.poiN|0:0)+1); m.poiM=Math.max(m.poiM||0,mul); };
g.link=(m,t,s)=>{ m.link=Math.max(m.link||0,t); m.linkS=Math.max(m.linkS||0,s); if(!sim()&&W.icd.lk<W.t){ W.icd.lk=W.t+.1; } };
g.inkAt=(m,mul)=>{ const x=m.x,z=m.z,w=FX.warn('circle',x,z,{r:2.1,c:'#97a7ff'}); W.tele.push({t:0,d:.45,w,mine:1,f:()=>{ g.aoe(x,z,2.1,mul,{fx:'ink'}); if(g.has('duo_fireink')) zone({x,z,r:1.9,l:3,own:'h',mul:.35,tick:.4,kind:'fire'}); }}); };
g.chain=(m,n,mul,src)=>{ const hitB=(b,k)=>{ if(src==='atk2') hurtMob(b,pow()*k,{src:'spell'}); else strike(b,k); }; let a=m; const seen=new Set([m]); for(let i=0;i<n;i++){ let b=null,q=30; for(const e of W.mobs) if(alive(e)&&!seen.has(e)){ const d=g.d2(e,a.x,a.z); if(d<q){ q=d; b=e; } } if(!b) break; seen.add(b); if(!sim()) FX.bolt(a.x,.9,a.z,b.x,.9,b.z,'#c7b0ff',.05,.18); hitB(b,mul*(b.slowT>0&&g.has('duo_storm')?2:1)); a=b; } if(!sim()&&seen.size>1) snd('orb',.5); };
g.thunder=(m,mul)=>{ if(!alive(m)) return; if(!sim()){ FX.bolt(m.x+1,11,m.z-1,m.x,.1,m.z,'#d8c8ff',.13,.26); FX.wave(m.x,m.z,1.5,'#c7b0ff',.3); FX.glow(m.x,.6,m.z,3,'#c7b0ff',.22); snd('thunder',.55); FX.kick(.12); } const k=m.slowT>0&&g.has('duo_storm')?2:1; for(const e of W.mobs.slice()) if(alive(e)&&at(e.x,e.z,m.x,m.z)<1+e.r) strike(e,mul*k,{stun:.15}); };
g.fall=(x,z,r,mul,kind)=>{ const w=FX.warn('circle',x,z,{r,c:'#ffd45a'}); W.tele.push({t:0,d:.36,w,mine:1,f:()=>{ g.aoe(x,z,r,mul,{knock:4,fx:kind==='ingot'?'gold':'boom'}); }}); };
g.pull=(x,z,r,k)=>{ g.each(m=>{ const d=at(m.x,m.z,x,z); if(d<r&&!m.boss){ m.kx=(x-m.x)/(d||1)*k*Math.min(1,d/3); m.kz=(z-m.z)/(d||1)*k*Math.min(1,d/3); m.kw=1; } }); if(!sim()) FX.wave(x,z,r*.7,'#ff86b6',.4); };
g.roller=(m,mul,sun)=>{ const a=Math.atan2(m.x-H.x,m.z-H.z); shot({own:'h',kind:sun?'sun':'rock',x:H.x,z:H.z,a,sp:10,r:.95,l:1.7,pierce:99,mul,src:'spell',knock:8}); snd('heavy'); };
/* 法術射出去的東西：從主角身上出發 */
g.spell=o=>shot(Object.assign({own:'h',src:'spell',x:H.x+Math.sin(o.a)*.4,z:H.z+Math.cos(o.a)*.4},o));
g.cub=(v,dt)=>{ if(!W.on) return; H.cubT-=dt; H.cubOn=1; if(H.cubT<=0){ const m=g.near(H.x,H.z,9); if(m){ H.cubT=1.6; H.cubAt={x:m.x,z:m.z,t:.45}; g.later(.16,()=>{ if(alive(m)) g.aoe(m.x,m.z,1.3,v,{fx:'claw'}); }); } } };
g.magnet=()=>{ for(const d of W.drops) d.go=1; };

/* ---------- 打到主角 ---------- */
g.hurt=(d,o={})=>{ if(!W||H.dead||P.hp<=0) return 0; if(W.bossDead||(W.cleared&&W.fight)) return -1; if(H.inv>0||H.dash>0||H.ultT>0) return -1; const S=S_(); if(o.shot){ const q=P.relics.find(r=>DG.RELICS[r.id].guardShot&&r.on); if(q){ q.on=0; H.inv=.4; if(!sim()){ FX.num(H.x,1.9,H.z,'擋下','#ffe9b0',1); snd('shield'); } return -1; } } if(H.bub){ H.bub=0; H.inv=.7; if(!sim()){ FX.num(H.x,1.9,H.z,'水泡擋下了','#9fe8f8',1); FX.wave(H.x,H.z,2,'#9fe8f8',.35); snd('glass'); } if(g.has('duo_pop')) g.aoe(H.x,H.z,4,3,{knock:10,fx:'bigwave'}); return -1; } if(W.rnd()<S.dodge){ H.inv=.35; if(!sim()) FX.num(H.x,1.9,H.z,'閃過','#d8f0ff',1); return -1; }
  const heat=P.heat|0; let k=o.trap?1:DG.FLOOR[W.floor].dmg; if(heat>=3) k*=1.15; if(o.trap) k*=Math.max(.1,1-S.trap); if(o.shot) k*=1-Math.min(.6,S.shotDef); d*=k; const c={g,x:H.x,z:H.z}; for(const h of DG.HK.guard){ c.b=h.b; d=h.f(c,d); }
  let red=1-Math.min(.65,S.def); d=Math.max(1,d*red);
  if(H.sh>0){ const q=Math.min(H.sh,d); H.sh-=q; d-=q; } H.inv=.55; H.hurtT=.4; H.en=Math.min(100,H.en+5); d=Math.round(d); W.took+=d; if(d>0){ P.hp-=d; P.took=(P.took|0)+d; }
  if(o.kx!=null){ H.vx=o.kx; H.vz=o.kz; } if(!sim()){ snd('hurt'); FX.kick(.7); FX.hold(.05); DG.buzz(35); if(d>0) FX.num(H.x,1.8,H.z,'−'+d,'#ff7a6a',1); FX.burst(H.x,.8,H.z,9,'#ff8a6a',{sp:3.4}); DG.UI&&DG.UI.hurt&&DG.UI.hurt(); }
  run('hurt',c); if(P.hp<=0) down(); return d; };
function down(){ const sv=P.relics.find(r=>DG.RELICS[r.id].save1&&!r.used); if(sv){ sv.used=1; P.hp=1; H.inv=2; if(!sim()){ FX.wave(H.x,H.z,5,'#ff86b6',.6); snd('level'); DG.UI.toast&&DG.UI.toast('平安繩留住你了','thread'); } return; } let rv=P.relics.find(r=>DG.RELICS[r.id].revive&&!r.used), k=0; if(rv){ rv.used=1; k=.4; } else if((DG.SV.tal.revive|0)&&!P.rev&&!P.pure){ P.rev=1; k=.3; }
  if(k){ P.hp=Math.round(P.maxHp*k); H.inv=2.2; if(!sim()){ FX.wave(H.x,H.z,6,'#ffd45a',.6); FX.burst(H.x,.8,H.z,40,'#ffd45a',{sp:5,up:4}); snd('level'); DG.UI.toast&&DG.UI.toast('你站起來了','heart'); } g.each(m=>{ if(at(m.x,m.z,H.x,H.z)<5) knock(m,m.x-H.x,m.z-H.z,9); }); W.shots=W.shots.filter(s=>{ if(s.own==='m'){ rm(s); return false; } return true; }); return; }
  P.hp=0; H.dead=1; H.deadT=0; if(!sim()){ snd('lose'); FX.hold(.2); FX.kick(1); } DG.onDead&&DG.onDead(); }

/* ---------- 飛出去的東西 ---------- */
/* 一般的子彈不用模型，全部交給 FX.shots 一次畫完；會滾的大球才用模型 */
const BALL={sun:'sunbug',bball:'sunbug',rock:'roller',stone:'roller'};
function shotMesh(s){ const G=new (T().Group)(), r=V.mob(BALL[s.kind]), b=r.p.ball; b.position.set(0,0,0); b.parent.remove(b); b.scale.setScalar(s.r/.5); G.add(b); s.roll=b; s.rig=r; G.position.set(s.x,s.y,s.z); G.rotation.y=s.a; return G; }
function shot(s){ if(W.shots.length>(s.own==='m'?230:380)) return null; s.y=s.y||(BALL[s.kind]?s.r:.75); s.vx=Math.sin(s.a)*s.sp; s.vz=Math.cos(s.a)*s.sp; s.t=0; s.hit=new Set(); s.pierce=s.pierce||0; if(!sim()&&BALL[s.kind]){ s.m=shotMesh(s); W.g.add(s.m); } W.shots.push(s); return s; }
const rm=s=>{ if(s.m){ if(s.rig){ s.rig.mat.dispose(); s.rig.free&&s.rig.free(); } if(s.m.parent) s.m.parent.remove(s.m); s.m=null; } };
g.shot=shot; g.rmShot=rm;
g.clearShots=()=>{ for(const s of W.shots) if(s.own==='m'){ if(!sim()) FX.burst(s.x,s.y,s.z,2,'#ffe9b0',{sp:1.4,s:.1}); rm(s); } W.shots=W.shots.filter(s=>s.own!=='m'); };
/* 子彈打中之後：爆炸、裂開 */
function onHit(s,m){ const S=S_(); if(s.boom) g.aoe(s.x,s.z,s.boom,s.mul*.8,{src:'atk2',fx:'boom'}); if(!s.bul) return; if(S.boomB&&g.icd('bb',.05)) g.aoe(s.x,s.z,1.8,s.mul*S.boomB*(1+S.boom),{src:'atk2',fx:'boom'}); if(S.splitN&&!s.sp1){ s.sp1=1; const n=S.splitN, a0=Math.atan2(s.vx,s.vz); for(let i=0;i<n;i++) shot({own:'h',src:'atk',tiny:1,kind:s.kind,x:s.x,z:s.z,a:a0+PI*.35*(n>1?i/(n-1)*2-1:0)+(W.rnd()-.5)*.3,sp:s.sp*.9,r:s.r*.62,l:.42,mul:s.mul*.42,pierce:0}).hit.add(m); } }
function shots(dt){ for(let i=W.shots.length-1;i>=0;i--){ const s=W.shots[i]; if(!s) continue; s.t+=dt; let end=s.t>=s.l;
    if(s.home&&!s.ret){ if(s.own==='h'){ const m=near2(s,s.hop!=null||s.kind==='heart'?14:7); if(m){ const a=U.ang(Math.atan2(s.vx,s.vz),Math.atan2(m.x-s.x,m.z-s.z),Math.min(1,s.home*dt)); s.a=a; s.vx=Math.sin(a)*s.sp; s.vz=Math.cos(a)*s.sp; } } else { const a=U.ang(Math.atan2(s.vx,s.vz),Math.atan2(H.x-s.x,H.z-s.z),Math.min(1,s.home*dt)); s.a=a; s.vx=Math.sin(a)*s.sp; s.vz=Math.cos(a)*s.sp; } }
    if(s.back){ if(!s.ret&&s.t>=s.l*.5){ s.ret=1; s.hit.clear(); s.l=9; } if(s.ret){ const a=Math.atan2(H.x-s.x,H.z-s.z); s.a=a; s.vx=Math.sin(a)*s.sp*1.15; s.vz=Math.cos(a)*s.sp*1.15; if(at(s.x,s.z,H.x,H.z)<.9||s.t>3.5) end=true; else end=false; } }
    if(s.acc){ s.vx*=1+s.acc*dt; s.vz*=1+s.acc*dt; } if(s.turn){ const c=Math.cos(s.turn*dt), n=Math.sin(s.turn*dt), x=s.vx*c+s.vz*n; s.vz=s.vz*c-s.vx*n; s.vx=x; s.a=Math.atan2(s.vx,s.vz); }
    s.x+=s.vx*dt; s.z+=s.vz*dt;
    if(s.zap&&(s.zk=(s.zk||0)-dt)<=0){ s.zk=.35; for(const m of g.nearest(s.x,s.z,3.4,3)){ if(!sim()) FX.bolt(s.x,.8,s.z,m.x,.8,m.z,'#c7b0ff',.05,.16); strike(m,s.zap*(m.slowT>0&&g.has('duo_storm')?2:1)); } }
    if(!s.ghost&&!s.ret){ if(s.bounce>0||s.kind==='bball'){ const r=Math.min(s.r*.8,s.kind==='bball'?9:.35); let b=0; if(Math.abs(s.x)>W.hx-r){ s.x=U.clamp(s.x,-W.hx+r,W.hx-r); s.vx=-s.vx; b=1; } if(Math.abs(s.z)>W.hz-r){ s.z=U.clamp(s.z,-W.hz+r,W.hz-r); s.vz=-s.vz; b=1; } for(const o of W.solid){ const ox=o.r?o.x:U.clamp(s.x,o.x-o.w/2,o.x+o.w/2), oz=o.r?o.z:U.clamp(s.z,o.z-o.d/2,o.z+o.d/2), q=(o.r||0)+r, d=at(s.x,s.z,ox,oz); if(d<q&&d>1e-3){ const nx=(s.x-ox)/d, nz=(s.z-oz)/d, dot=s.vx*nx+s.vz*nz; if(dot<0){ s.vx-=2*dot*nx; s.vz-=2*dot*nz; b=1; } s.x=ox+nx*q; s.z=oz+nz*q; } } if(b){ s.a=Math.atan2(s.vx,s.vz); s.bn=(s.bn|0)+1; if(s.own==='h'){ s.hit.clear(); s.t=Math.min(s.t,s.l*.35); } else if(!sim()&&s.kind==='bball'){ snd('boom',.35); FX.kick(.25); FX.burst(s.x,.4,s.z,8,'#ffcf7a',{sp:3}); } if(s.bounce&&s.bn>s.bounce) end=true; s.onB&&s.onB(s); } }
      else if(blocked(s.x,s.z,s.own==='m'?Math.min(.12,s.r*.4):.05)){ end=true; breakAt(s.x,s.z,.4); if(!sim()&&s.r<1) FX.burst(s.x,s.y,s.z,s.own==='h'?2:3,FX.shotC(s.kind),{sp:2,s:.1,l:.22}); if(s.own==='h'&&s.bul&&S_().boomB) onHit(s,null); } }
    if(s.own==='h'){ if(s.mul) for(const m of W.mobs.slice()){ if(!alive(m)||s.hit.has(m)||at(m.x,m.z,s.x,s.z)>s.r+m.r) continue; if(m.shell){ s.hit.add(m); if(!sim()){ snd('spike',.4); FX.burst(s.x,.9,s.z,3,'#ffe9b0',{sp:3,s:.1,l:.2}); } hurtMob(m,pow()*s.mul*.12,{src:'trap',pure:1}); if(s.pierce--<=0){ end=true; break; } continue; } s.hit.add(m); strike(m,s.mul,{src:s.src||'atk',tiny:s.tiny,knock:s.knock,burn:s.burn,kx:s.vx,kz:s.vz,fx:s.x-s.vx*.1,fz:s.z-s.vz*.1}); if(!W) return; onHit(s,m); if(s.hop!=null){ s.hit.clear(); s.hit.add(m); if(g.has('duo_taichi')) g.chain(m,2,.6); if(--s.hop<=0){ end=true; break; } } else if(s.pierce--<=0){ end=true; break; } } if(breakAt(s.x,s.z,s.r)&&s.pierce<=0&&!s.back) end=true; }
    else { if(at(s.x,s.z,H.x,H.z)<s.r*.8+.24&&!s.hit.has(H)){ const q=g.hurt(s.dmg,{trap:s.trap,shot:!s.trap,kx:s.push?s.vx*.6:null,kz:s.vz*.6}); if(q>=0){ s.hit.add(H); if(!s.keep) end=true; if(s.slow) H.slowT=s.slow; } else if(s.keep){ s.hit.add(H); g.later(.4,()=>s.hit.delete(H)); } } if(s.mobs) for(const m of W.mobs.slice()) if(alive(m)&&m!==s.from&&!s.hit.has(m)&&at(m.x,m.z,s.x,s.z)<s.r+m.r){ s.hit.add(m); hurtMob(m,s.mobs,{src:'trap',pure:1}); knock(m,s.vx,s.vz,8); } }
    if(s.trail&&(s.tk=(s.tk||0)+dt)>.22){ s.tk=0; zone({x:s.x,z:s.z,r:.8,l:2.4,own:'m',dmg:s.trail,kind:'fire'}); }
    if(end){ s.end&&s.end(s); rm(s); const j=W.shots.indexOf(s); if(j>=0) W.shots.splice(j,1); }
    else if(s.m){ s.m.position.set(s.x,s.y+(s.arc?Math.sin(s.t/s.l*PI)*s.arc:0),s.z); s.m.rotation.y=s.a; if(s.roll) s.roll.rotation.x+=s.sp*dt/s.r; } } }
const near2=(s,r)=>{ let b=null,q=r; for(const m of W.mobs) if(alive(m)&&!s.hit.has(m)&&!m.inv){ const d=at(m.x,m.z,s.x,s.z)-m.r; if(d<q){ q=d; b=m; } } return b; };

/* ---------- 地上一片：火、毒、水、陽光 ---------- */
const ZC={fire:'#ff7a2a',venom:'#8be04a',water:'#4fc3e6',sun:'#ffcf4a',sand:'#d9ad72'};
function zone(z){ z.t=0; z.k=0; if(!sim()){ z.w=FX.warn('ring',z.x,z.z,{r:z.r,i:0,c:ZC[z.kind]}); z.w.set(1); z.w.m.material.uniforms.uO.value=z.kind==='sand'?.5:.62; } W.zones.push(z); return z; }
g.zone=zone;
function zones(dt){ for(let i=W.zones.length-1;i>=0;i--){ const z=W.zones[i]; z.t+=dt; z.k-=dt; if(z.t>=z.l){ z.w&&z.w.end(); W.zones.splice(i,1); continue; } if(z.w){ z.w.m.material.uniforms.uO.value=(z.kind==='sand'?.45:.6)*Math.min(1,z.t*5,(z.l-z.t)*3); if(Math.random()<dt*(z.kind==='fire'||z.kind==='sun'?9:4)){ const a=Math.random()*6.28,q=Math.sqrt(Math.random())*z.r; FX.burst(z.x+Math.cos(a)*q,.1,z.z+Math.sin(a)*q,1,ZC[z.kind],{sp:.3,up:z.kind==='fire'?2.6:1.3,g:z.kind==='fire'?-1:1,s:.2,l:.6}); } }
    if(z.own==='h'){ if(z.k<=0){ z.k=z.tick||.4; for(const m of W.mobs.slice()) if(alive(m)&&at(m.x,m.z,z.x,z.z)<z.r+m.r*.6) strike(m,z.mul,{slow:z.slow}); } }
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
function breakAt(x,z,r,foe){ let n=0; for(const h of W.haz) if(!h.dead&&(h.k==='pot'||h.k==='jar')&&!h.fuse&&at(h.x,h.z,x,z)<r+h.r+.12){ n++; if(h.k==='pot'){ rmSolid(h); if(!sim()){ snd('glass'); FX.burst(h.x,.4,h.z,12,V.TH[W.L.th].wl,{sp:3,up:3,s:.17,hard:1}); } P.pots=(P.pots|0)+1; const q=W.rnd(); if(q<.42&&g.cap('pot',9)) g.drop('coin',h.x,h.z,1+((W.rnd()*3)|0)); else if(q<.47&&P.hp<P.maxHp) g.drop('heart',h.x,h.z,1); else if(q<.51) g.drop('cu',h.x,h.z,1); } else { h.fuse=foe?.22:.38; h.foe=foe; h.ft=0; if(!sim()) h.w=FX.warn('circle',h.x,h.z,{r:2.7}); } } W.haz.some(h=>h.dead)&&(W.haz=W.haz.filter(h=>!h.dead)); return n; }
g.breakAt=breakAt;
g.blast=(x,z,r,mobD,heroD,o={})=>{ const k=1+S_().boom; if(!sim()){ FX.burst(x,.6,z,34,'#ff9a3a',{sp:6,up:4,s:.32,l:.5}); FX.burst(x,.6,z,14,'#5a3a2a',{sp:4,up:4,s:.3,l:.8,hard:1}); FX.wave(x,z,r,'#ffb040',.35); FX.glow(x,.8,z,r*2.4,'#ffb040',.25); snd('boom'); FX.kick(.7); } for(const m of W.mobs.slice()) if(m!==o.from&&alive(m)&&at(m.x,m.z,x,z)<r+m.r){ hurtMob(m,mobD*k,{src:'trap',pure:1,col:'#ffb060'}); if(!m.dead) knock(m,m.x-x,m.z-z,11); } if(heroD&&!(o.self&&S_().safe)&&at(H.x,H.z,x,z)<r+.1){ const l=at(H.x,H.z,x,z)||1; g.hurt(heroD,{trap:o.trap,kx:(H.x-x)/l*7,kz:(H.z-z)/l*7}); } breakAt(x,z,r,1); };
function hazards(dt){ const fast=(P.heat|0)>=5?1.35:1; for(const h of W.haz.slice()){ if(h.dead) continue; if(h.fuse){ h.ft+=dt; h.w&&h.w.set(h.ft/h.fuse); if(h.m){ h.m.scale.setScalar(.9+Math.sin(h.ft*40)*.05+h.ft*.3); h.m.material.userData.u.uF.value=.5+.5*Math.sin(h.ft*46); } if(h.ft>=h.fuse){ h.w&&h.w.end(); rmSolid(h); W.haz=W.haz.filter(q=>q!==h); g.blast(h.x,h.z,2.7,hzM()*2.1,17,{trap:1,self:!h.foe}); } continue; }
    if(h.k==='spike'){ h.t+=dt*fast; const c=(h.t+h.ph)%3.6, up=c>2.5&&c<3.45, w=c>1.9&&c<=2.5; if(h.m){ const y=up?Math.min(1,(c-2.5)*16):w?.16+Math.sin(c*60)*.03:Math.max(0,.9-(c)*4); h.m.userData.s.position.y=-.62+y*.62; } if(up&&!h.up){ if(!sim()&&at(h.x,h.z,H.x,H.z)<7) snd('spike',.7); h.done=new Set(); } h.up=up; if(up){ const s=h.s+.12; if(!h.done.has(H)&&Math.abs(H.x-h.x)<s&&Math.abs(H.z-h.z)<s){ if(g.hurt(10,{trap:1})>=0) h.done.add(H); } for(const m of W.mobs.slice()) if(!h.done.has(m)&&alive(m)&&!m.fly&&!m.boss&&Math.abs(m.x-h.x)<s&&Math.abs(m.z-h.z)<s){ h.done.add(m); hurtMob(m,hzM()*(m.elite?.7:1),{src:'trap',pure:1,col:'#ffb060'}); if(!m.dead) g.slow(m,.4,.8); } } }
    else if(h.k==='vent'){ h.t+=dt*fast; const c=(h.t+h.ph)%4.4, L=h.L||(h.L=ray(h.x,h.z,h.ang,h.l)); if(c>2.4&&c<3.1){ if(!h.w0){ h.w0=FX.warn('line',h.x,h.z,{l:L,w:1.1,ang:h.ang,c:'#ffa03a'}); } h.w0.set((c-2.4)/.7); } else if(c>=3.1&&c<4.1){ if(h.w0){ h.w0.end(); h.w0=null; if(!sim()&&at(h.x,h.z,H.x,H.z)<9) snd('wave',.8); } h.hk=(h.hk||0)-dt; const o={x:h.x,z:h.z,l:L,w:1.1,ang:h.ang}; if(!sim()) for(let i=0;i<3;i++) FX.burst(h.x+Math.sin(h.ang)*.3,.55,h.z+Math.cos(h.ang)*.3,1,i?'#ff8a2a':'#ffd45a',{sp:L*3.2,dx:Math.sin(h.ang),dz:Math.cos(h.ang),up:.6,g:0,s:.5,l:.42,dr:1}); if(inLine(o,H.x,H.z,.2)) g.hurt(9,{trap:1}); if(h.hk<=0){ h.hk=.3; for(const m of W.mobs.slice()) if(alive(m)&&inLine(o,m.x,m.z,m.r*.6)) hurtMob(m,hzM()*.4,{src:'trap',pure:1,col:'#ffb060'}); } } }
    if(h.tick) h.tick(h,dt); } }

/* ---------- 掉在地上的 ---------- */
const DI={coin:['coin','#ffd45a',.62],heart:['heart','#ff7a7a',.8],cu:['ore','#e09a5a',.8],gold:['gold','#ffe27a',.8]};
g.drop=(k,x,z,n=1)=>{ const o=k==='coin'?n:1, c=k==='coin'?Math.min(4,Math.ceil(n/2)):n; let left=n; for(let i=0;i<c;i++){ const v=k==='coin'?Math.ceil(left/(c-i)):1; left-=v; const a=W.rnd()*6.283, d={k,v,x,z,y:.6,vx:Math.cos(a)*(1.2+W.rnd()*2),vz:Math.sin(a)*(1.2+W.rnd()*2),vy:4+W.rnd()*2,t:0}; if(!sim()){ const q=DI[k]||DI.coin; d.m=V.signSprite(DG.ICON[q[0]]?q[0]:'coin',q[1],q[2]); W.g.add(d.m); if(k!=='coin'){ const h=new (T().Sprite)(V.glowMat(q[1],.5)); h.scale.set(1.5,1.5,1); d.m.add(h); h.position.z=-.01; } } W.drops.push(d); } };
function drops(dt){ const R=1.7+S_().magnet; for(let i=W.drops.length-1;i>=0;i--){ const d=W.drops[i]; d.t+=dt; if(d.y>.35||d.vy>0){ d.vy-=16*dt; d.y+=d.vy*dt; if(d.y<.35){ d.y=.35; d.vy=d.vy<-2?-d.vy*.4:0; } d.x+=d.vx*dt; d.z+=d.vz*dt; d.vx*=1-3*dt; d.vz*=1-3*dt; push(d,.25); } const q=at(d.x,d.z,H.x,H.z); if(d.t>.45&&(q<R||d.go||(W.cleared&&!d.stay&&d.t>.6))){ d.go=1; const s=(7+d.t*5)*dt; if(q<.5||q<s){ take(d); if(d.m) V.free(d.m); W.drops.splice(i,1); continue; } d.x+=(H.x-d.x)/q*s; d.z+=(H.z-d.z)/q*s; d.y=.6; } if(d.m) d.m.position.set(d.x,d.y+(d.go?0:Math.sin(d.t*4)*.05),d.z); } }
function take(d){ if(d.k==='coin'){ g.coin(d.v); snd('coin',.7); } else if(d.k==='heart') g.heal(8*(1+S_().heart)); else if(d.k==='gold'){ P.gold+=d.v; snd('coin'); } else { g.mat('cu',1); snd('pick',.8); if(!sim()) FX.num(H.x,1.9,H.z,'礦石 +1','#e0a060',1); } if(DG.HK.pick.length) run('pick',{g,x:H.x,z:H.z,k:d.k}); }

/* ---------- 主角：自動射擊 ---------- */
const WP=()=>DG.WEAPONS[P.w];
const reach=()=>WP().l*(1+S_().range)*(WP().back?1:1); DG.reach=reach;
/* 找最近、而且中間沒有被柱子擋住的 */
function target(R){ const l=[]; for(const m of W.mobs){ if(!alive(m)||m.spawn>0||m.inv||m.shell&&W.mobs.length>1) continue; const d=at(m.x,m.z,H.x,H.z)-m.r; if(d<R) l.push([d-(m===H.tg?.8:0)-(m.k==='lotus'?1:0),m]); } l.sort((a,b)=>a[0]-b[0]); for(const [d,m] of l.slice(0,5)){ const q=at(m.x,m.z,H.x,H.z); if(ray(H.x,H.z,Math.atan2(m.x-H.x,m.z-H.z),q)>=q-m.r-.4) return m; } return l.length?l[0][1]:null; }
function volley(a,o={}){ const w=WP(), S=S_(), ar=w.around, bl=b=>{ const q=shot(Object.assign({own:'h',src:'atk',bul:1,kind:w.kind,x:H.x+Math.sin(b.a)*.45,z:H.z+Math.cos(b.a)*.45,sp:w.sp*Math.max(.4,1+S.bsp),r:w.r*(1+S.size),l:reach()/(w.sp*Math.max(.4,1+S.bsp))*(w.back?2:1),mul:1,knock:.5+S.knock,pierce:(w.back||o.back?99:0)+S.pierce,bounce:w.back?0:S.bounce,home:S.homeB,back:w.back||0},b)); if(q&&o){ if(o.mul) q.mul*=o.mul; if(o.size) q.r*=o.size; if(o.boom) q.boom=o.boom; if(o.kind) q.kind=o.kind; if(o.back&&!w.back){ q.back=1; q.kind='wheel'; q.l*=1.4; } if(o.pierce) q.pierce+=o.pierce; } };
  if(ar){ const n=w.cnt+S.around+S.shots*2; H.wa=(H.wa||0)+.21; for(let i=0;i<n;i++) bl({a:H.wa+i/n*6.283}); }
  else { const n=w.cnt+S.shots, sp=w.sprd||.14; for(let i=0;i<n;i++) bl({a:a+(i-(n-1)/2)*sp+(w.sprd?(W.rnd()-.5)*.06:0)}); }
  for(let i=0;i<S.back;i++) bl({a:a+PI+(i?.2*(i%2?1:-1):0)}); if(S.side) for(let i=0;i<S.side;i++) for(const e of [-1,1]) bl({a:a+e*(PI/2+i*.2)}); }
function fire(tg){ const w=WP(), S=S_(); const a=tg?Math.atan2(tg.x-H.x,tg.z-H.z):H.ang; H.tg=tg; H.vn++; H.rec=1; let o={}; for(const [n,q] of DG.NTH) if(H.vn%n===0) o=Object.assign(o,q); volley(a,o); if(S.twice&&W.rnd()<S.twice) g.later(.09,()=>{ if(!H.dead) volley(H.tg&&alive(H.tg)?Math.atan2(H.tg.x-H.x,H.tg.z-H.z):a); }); if(!sim()) snd(w.kind==='water'||w.kind==='wheel'?'orb':w.kind==='fire'?'swing':'shot',.5); }
/* 大招：開天見日。清掉全部的敵人子彈，整個畫面都痛 */
function ult(){ H.en=0; H.ultT=.62; H.act={k:'ult',t:0,l:.62,a:H.ang}; g.clearShots(); snd('charge'); if(!sim()) FX.wave(H.x,H.z,3,'#ffd45a',.4); g.later(.34,()=>{ const r=11; for(const m of W.mobs.slice()) if(alive(m)&&at(m.x,m.z,H.x,H.z)<r+m.r) strike(m,9,{src:'ult',knock:10}); breakAt(H.x,H.z,r); g.clearShots(); if(!sim()){ FX.wave(H.x,H.z,r,'#ffe27a',.55); FX.wave(H.x,H.z,r*.6,'#fff6d0',.4); FX.burst(H.x,1,H.z,60,'#ffd45a',{sp:10,up:5,s:.32,l:.8}); FX.glow(H.x,1.4,H.z,14,'#ffd45a',.5); snd('boom'); snd('level'); FX.kick(1); FX.hold(.09); DG.buzz(60); } }); }
DG.ultGo=ult;
/* 會自己放的法術 */
function casts(dt){ if(!W.on||W.cleared||H.dead) return; const S=S_(); for(const c of DG.CASTS){ const b=c.b; b.ct=(b.ct==null?Math.min(1.2,c.cd*.4):b.ct)-dt*(1+S.spCd); if(b.ct<=0){ if(c.f(g,c.v,b)){ b.ct=c.cd; if(S.echo&&W.rnd()<S.echo) g.later(.35,()=>{ if(!H.dead&&W.on) c.f(g,c.v,b); }); } else b.ct=.25; } }
  const O=S.orb; if(O){ H.orb+=dt*3; const R=2.3*(O.k>1?1.2:1), q=.55*O.k; H.obn=O.n; for(let i=0;i<O.n;i++){ const x=H.x+Math.cos(H.orb+i/O.n*6.283)*R, z=H.z+Math.sin(H.orb+i/O.n*6.283)*R; for(const m of W.mobs.slice()) if(alive(m)&&(m.obt||0)<W.t&&at(m.x,m.z,x,z)<q+m.r){ m.obt=W.t+.45; strike(m,O.m*(O.k>1?1.3:1),{knock:3,burn:.25}); if(!W) return; } } } }

DG.heroStep=dt=>{ const I=DG.IN, S=S_(); H.t+=dt; for(const k of ['inv','slowT','hurtT','ultT']) if(H[k]>0) H[k]-=dt; H.rec*=Math.exp(-9*dt); let bf=0; for(const k in H.buff){ const b=H.buff[k]; if((b.t-=dt)<=0){ delete H.buff[k]; if(b.stat) bf=1; } } if(bf) DG.restat();
  if(H.dead){ H.deadT+=dt; return; }
  if(H.dashN<H.dashMax&&(H.dashCd-=dt)<=0){ H.dashN++; H.dashCd=1; }
  const fz=DG.frozen, mvx=I.mx, mvz=I.mz, mv=hyp(mvx,mvz); H.vx*=Math.exp(-9*dt); H.vz*=Math.exp(-9*dt); if(hyp(H.vx,H.vz)>.1){ H.x+=H.vx*dt; H.z+=H.vz*dt; }
  if(!fz&&I.take('dash')&&H.dashN>0&&H.dash<=0&&H.ultT<=0){ H.dashN--; if(H.dashCd<=0||H.dashN===H.dashMax-1) H.dashCd=1; H.dash=.22; H.da=mv>.15?Math.atan2(mvx,mvz):H.ang; H.ang=H.da; H.act=null; H.inv=Math.max(H.inv,.3); H.still=0; snd('dash'); if(!sim()) FX.burst(H.x,.2,H.z,8,'#f0d8a8',{sp:1.6,s:.22}); run('dash',{g,x:H.x,z:H.z}); breakAt(H.x,H.z,.35); }
  if(H.dash>0){ const d=Math.min(dt,H.dash), s=16.5; H.x+=Math.sin(H.da)*s*d; H.z+=Math.cos(H.da)*s*d; H.dash-=dt; H.mv=1; push(H,.34); breakAt(H.x,H.z,.3); if(H.dash<=0) run('dashEnd',{g,x:H.x,z:H.z}); return; }
  if(!fz&&W.on&&I.take('ult')&&H.en>=100&&H.ultT<=0) ult();
  if(H.act){ H.act.t+=dt; if(H.act.t>=H.act.l) H.act=null; }
  const go=mv>.12&&!fz&&H.ultT<=0; H.still=go?0:H.still+dt; const sp=5.3*(1+S.speed+(P.hp<P.maxHp*.3?S.lowSpeed:0))*(H.slowT>0?.58:1); if(go){ H.x+=mvx*sp*dt; H.z+=mvz*sp*dt; H.mv=U.lerp(H.mv,mv,.25); } else H.mv=U.lerp(H.mv,0,.2); push(H,.34);
  let tg=null; if(!fz&&W.on&&H.ultT<=0){ tg=H.tg&&alive(H.tg)&&H.rt>0?H.tg:target(reach()*.98); H.rt=(H.rt||0)>0&&tg===H.tg?H.rt-dt:.3; H.tg=tg; } else if(W.L.camp&&!fz&&DG.campShoot){ tg=W.mobs.find(m=>m.k==='dummy'&&at(m.x,m.z,H.x,H.z)<7)||null; }
  if(tg){ H.ang=U.ang(H.ang,Math.atan2(tg.x-H.x,tg.z-H.z),1-Math.exp(-18*dt)); H.fdir=mv>.12?Math.atan2(mvx,mvz):null; } else { H.fdir=null; if(go) H.ang=U.ang(H.ang,Math.atan2(mvx,mvz),1-Math.exp(-16*dt)); }
  H.ft-=dt*(1+S.aspd+(go?S.moveAspd:0)); if(H.ft<=0){ if(tg){ H.ft=WP().rate; fire(tg); } else H.ft=0; }
  casts(dt); };

function fxAt(k,x,z,r){ if(!k||sim()) return; if(k==='bub'){ FX.wave(x,z,1.4,'#9fe8f8',.4); snd('shield',.6); } else if(k==='drum'){ FX.wave(x,z,r,'#ff9a5a',.5); FX.wave(x,z,r*.6,'#ffd45a',.4); snd('boom',.7); FX.kick(.4); } else if(k==='wave'||k==='bigwave'||k==='splash'){ FX.wave(x,z,r,'#63cdea',k==='bigwave'?.5:.32); FX.ring(x,z,r,k==='bigwave'?26:10,'#9fe8f8',{y:.25,up:2,g:6}); snd('wave',k==='bigwave'?1:.5); } else if(k==='claw'){ for(let i=-1;i<2;i++) FX.bolt(x-.7+i*.32,1.5,z-.3,x+.4+i*.32,.3,z+.4,'#ffb84a',.06,.2); FX.burst(x,.8,z,5,'#ffb84a',{sp:3}); snd('swing',.8); } else if(k==='tiger'){ FX.wave(x,z,r,'#f5ac3d',.35); FX.burst(x,.8,z,20,'#f5ac3d',{sp:5,up:3,s:.26}); snd('roar',.35); FX.kick(.4); } else if(k==='thread'){ FX.bolt(H.x,.9,H.z,x,.9,z,'#ff86b6',.04,.3); FX.burst(x,.9,z,6,'#ff86b6',{sp:2}); } else if(k==='ink'){ FX.wave(x,z,r,'#97a7ff',.35); FX.burst(x,.7,z,16,'#5a6ae0',{sp:3.4,s:.24,hard:1}); snd('ink'); } else if(k==='gold'){ FX.burst(x,.8,z,14,'#ffd658',{sp:4,up:4,s:.17,hard:1}); FX.wave(x,z,r,'#ffd658',.28); snd('coin'); } else if(k==='spark'){ FX.wave(x,z,r,'#c7b0ff',.3); for(let i=0;i<5;i++){ const a=i*1.256; FX.bolt(x,.5,z,x+Math.cos(a)*r,.3,z+Math.sin(a)*r,'#d8c8ff',.05,.2); } snd('thunder',.5); } else if(k==='thorn'){ FX.wave(x,z,r,'#8be06a',.3); FX.burst(x,.7,z,18,'#8be06a',{sp:6,up:1.4,s:.14}); } else { FX.wave(x,z,r,'#ffb040',.3); FX.burst(x,.5,z,k==='rock'?20:12,k==='rock'?'#a88868':'#ffb040',{sp:4.4,up:3.4,s:.22,hard:k==='rock'}); snd('boom',k==='rock'?.7:.45); FX.kick(.3); } }
g.fxAt=fxAt;

/* ---------- 每一格 ---------- */
DG.step=dt=>{ if(!W) return; W.t+=dt; for(let i=W.late.length-1;i>=0;i--){ const l=W.late[i]; if((l.t-=dt)<=0){ W.late.splice(i,1); l.f(); if(!W) return; } }
  if(W.on&&!W.cleared) DG.hook('tick',{dt}); DG.heroStep(dt); if(!W) return; DG.mobsStep(dt); if(!W) return; shots(dt); zones(dt); teles(dt); hazards(dt); drops(dt); for(const p of W.props) p.tick&&p.tick(p,dt); };
/* 開打／下一波／清完 */
DG.go=()=>{ if(W.L.boss){ W.on=true; DG.boss(W.L.boss); } else if(W.waves.length){ W.on=true; wave(); } else W.cleared=1; };
function wave(){ const L=W.waves.shift(); W.wn++; W.wt=0; if(!L) return; L.forEach((q,i)=>{ const o=q.x!=null?q:spotFar(); g.later(i*.07,()=>{ if(W) DG.spawn(q.k,o.x,o.z,{elite:q.e}); }); }); W.pendN=L.length; g.later(L.length*.07+.1,()=>{ if(W) W.pendN=0; }); }
const spotFar=()=>{ for(let i=0;i<30;i++){ const s=spot(0,0,.8); const d=at(s.x,s.z,H.x,H.z); if(d>5&&d<13) return s; } return spot(0,0,.8); };
g.spotFar=spotFar;
DG.boulder=(h,dt)=>{ h.n=(h.n==null?1.2:h.n)-dt; if(h.n>0) return; h.n=2.9; const x=[-2.6,0,2.6][(W.rnd()*3)|0], L=g.ray(x,h.z,0,40); const w=FX.warn('line',x,h.z,{l:L,w:1.5,ang:0}); W.tele.push({t:0,d:.95,w,mine:1,f:()=>shot({own:'m',kind:'stone',x,z:h.z,a:0,sp:7.4,r:.72,l:3.4,dmg:13,trap:1,keep:1,push:1,ghost:0})}); };
DG.waves=dt=>{ if(!W.on||W.cleared||W.L.boss||W.hold>W.t) return; W.wt+=dt; const n=W.mobs.filter(m=>!m.dead).length; if(W.pendN>0) return; if(W.waves.length&&(n===0||(n<=3&&W.wt>3)||(W.wt>11&&n<15))) wave(); else if(!W.waves.length&&n===0&&W.wt>.4) DG.cleared(); };
DG.cleared=()=>{ if(W.cleared) return; W.cleared=1; W.on=false; g.clearShots(); for(const z of W.zones) if(z.own==='m') z.l=Math.min(z.l,z.t+.4); for(const t of W.tele) if(!t.mine){ t.dead=1; t.w.end(); } if(W.fight){ DG.hook('clear'); const l=(DG.SV.tal.heal|0); if(l&&!P.pure) g.heal(l); } snd('clear'); DG.onClear&&DG.onClear(); };
})();
