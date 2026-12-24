/* 沙漠地下城：一趟的流程。路線、獎勵、加護、聖物、商店、鍛造、奇遇、王、結局 */
(function(){
'use strict';
const DG=window.DG, U=DG.U, g=DG.G, AU=DG.AU, R=DG.RUN={};
const snd=k=>{ if(!DG.sim) AU.play(k); };
const P=()=>DG.P, UI=()=>DG.UI, SV=()=>DG.SV, tal=k=>P().pure?0:(SV().tal[k]|0);
const ROWS=8; R.ROWS=ROWS;
let rs=null; const rnd=()=>{ const v=rs(); P().rs=rs.state(); return v; }; R.rnd=rnd;

/* ---------- 路線圖 ---------- */
/* 路線只看這一趟的號碼和第幾層，跟中間選了什麼無關（今日之門才會大家都一樣） */ R.genMap=floor=>{ const keep=rs, p=P(); rs=U.rng((p.seed+floor*7919)>>>0||1); try{ mapOf(floor); }finally{ rs=keep; p.rs=rs.state(); } };
const mapOf=floor=>{ const p=P(), heat=p.heat|0, rows=[]; const lanes=4; const at=[]; for(let r=0;r<ROWS;r++) at.push(new Map());
  const np=4; for(let i=0;i<np;i++){ let c=i<lanes?i:(rnd()*lanes)|0; if(i===3&&rnd()<.35) c=(rnd()*lanes)|0; for(let r=0;r<ROWS;r++){ if(!at[r].has(c)) at[r].set(c,{c,to:new Set()}); if(r<ROWS-1){ let n=U.clamp(c+((rnd()*3)|0)-1,0,lanes-1); for(const [a,q] of at[r]) if((a<c&&[...q.to].some(t=>t>n))||(a>c&&[...q.to].some(t=>t<n))) n=c; at[r].get(c).to.add(n); c=n; } } }
  for(let r=0;r<ROWS;r++){ const l=[...at[r].values()].sort((a,b)=>a.c-b.c); rows.push(l.map(q=>({c:q.c,jx:(rnd()-.5)*.24,t:'fight',to:[...q.to]}))); }
  for(let r=0;r<ROWS-1;r++) for(const q of rows[r]) q.to=q.to.map(c=>rows[r+1].findIndex(z=>z.c===c)).filter(i=>i>=0);
  const mid=[]; for(let r=1;r<ROWS-1;r++) rows[r].forEach((q,i)=>{ if(r===3){ q.t=rnd()<.62?'treasure':'fight'; return; } mid.push([r,q]); });
  if(!rows[3].some(q=>q.t==='treasure')) rows[3][(rnd()*rows[3].length)|0].t='treasure';
  const W={fight:58,event:17,elite:heat>=2?18:12,shop:9,forge:9,trial:floor?7:4}; for(const [r,q] of mid){ const l=Object.keys(W).filter(k=>!((k==='elite'||k==='trial')&&r<2)&&!((k==='shop'||k==='forge')&&r<2)); q.t=U.weigh(l,k=>W[k],rnd); }
  const need=(k,lo,hi)=>{ if(mid.some(([r,q])=>q.t===k)) return; const l=mid.filter(([r,q])=>r>=lo&&r<=hi&&(q.t==='fight'||q.t==='event')&&!q.fx); if(l.length){ const q=l[(rnd()*l.length)|0][1]; q.t=k; q.fx=1; } }; need('shop',4,6); need('forge',2,6); need('elite',4,6); need('event',1,6); need('fight',1,2);
  rows[ROWS-1].forEach(q=>{ q.t='rest'; }); rows[0].forEach(q=>{ q.t='fight'; });
  rows.forEach((l,r)=>{ const used=[]; l.forEach(q=>{ if(q.t==='fight'){ q.rw=rollRw(used,floor,r); used.push(q.rw.k+(q.rw.g||'')); } if(q.t==='trial') q.rw={k:'stack'}; if(q.t==='elite') q.rw={k:'relic'}; }); });
  p.map={rows}; p.row=-1; p.node=-1; p.path=[]; };
function rollRw(used,floor,r){ const p=P(); const w={boon:60,level:r>1||floor?13:0,coin:9,mat:13,hp:7,relic:floor*2+4}; if(r===0) return rwBoon(used); for(let i=0;i<9;i++){ const k=U.weigh(Object.keys(w),x=>w[x],rnd); if(k==='boon'){ const b=rwBoon(used); if(!used.includes('boon'+b.g)) return b; } else if(!used.includes(k)) return {k}; } return rwBoon(used); }
function rwBoon(used){ const p=P(), gs=Object.keys(DG.GODS), my=new Set(p.boons.map(b=>DG.BOONS[b.id].g)); const l=gs.filter(x=>!used.includes('boon'+x)); return {k:'boon',g:U.weigh(l.length?l:gs,x=>my.has(x)&&!p.daily?1.7:1,rnd)}; }
R.next=()=>{ const p=P(); if(p.row<0) return p.map.rows[0].map((q,i)=>i); if(p.row>=ROWS-1) return []; return p.map.rows[p.row].length?p.map.rows[p.row][p.node].to:[]; };

/* ---------- 開始一趟 ---------- */
R.start=(o={})=>{ if(DG.W) DG.leaveRoom(); const s=SV(), seed=o.seed||((Math.random()*2**31)|0)+1; rs=U.rng(seed); const p=DG.P={v:1,seed,rs:0,floor:0,row:-1,node:-1,map:null,path:[],hp:100,maxHp:0,hpAdd:0,coin:0,w:o.w||s.wsel,wlv:0,fg:[],affix:[],mat:{cu:0,ob:0,au:0},boons:[],relics:[],cards:[],extra:{},flags:{},shard:0,reroll:0,daily:o.daily||'',heat:o.heat==null?(s.heat|0):o.heat,kills:0,took:0,got:0,time:0,en:0,skCd:0,pend:[],ev:[],rooms:0,stage:'open',pure:!!o.pure,gold:0,cg:[]};
  if(!p.pure){ p.cards=s.eq.filter(k=>s.cards[k]).slice(0,1+tal('slot')).map(k=>[k,R.cardLv(s.cards[k])]); p.reroll=tal('reroll'); p.coin=20*tal('coin'); p.mat.cu=2*tal('forge'); } else p.reroll=o.reroll||0; if(!DG.weaponDefault) DG.weaponDefault=1;
  DG.H=null; DG.restat(); p.hp=p.maxHp; if(!p.pure&&s.sup){ const q=s.sup; if(q.water){ g.maxHp(20); p.hp=p.maxHp; } if(q.purse) p.coin+=60; if(q.ore) p.mat.cu+=4; if(q.dice) p.reroll+=2; if(q.inc) p.pend.push('boon'); s.sup={}; } if(!DG.sim) s.st.runs++; R.genMap(0); gate(); R.save(); opening(); };
const gate=()=>{ const p=P(); p.room={t:'gate',seed:7,done:1}; const L={t:'gate',th:p.floor,hx:5.6,hz:6.2,seed:7+p.floor,doorN:1,calm:1,start:{x:0,z:2.9,ang:Math.PI},cor:[],haz:[],waves:[],obs:[{k:'pillar',x:-4,z:-4,r:.58},{k:'pillar',x:4,z:-4,r:.58}],floor:p.floor,row:0}; DG.enter(L,p); const w=DG.W; w.cleared=1; w.solid.push({x:0,z:-1.6,r:1.1}); if(!DG.sim){ let m=null; w.sphinx=()=>{ if(m) DG.V.free(m); m=DG.V.eventMesh('sphinx',p.floor); m.position.set(0,0,-1.6); w.g.add(m); }; w.sphinx(); } DG.onEnter&&DG.onEnter(L); };
R.cardLv=n=>n>=6?3:n>=3?2:1;
R.save=()=>{ if(DG.sim) return; const p=P(); if(!p||p.done) SV().run=null; else SV().run=JSON.parse(JSON.stringify(p,(k,v)=>k[0]==='_'?undefined:v)); DG.save(); };
R.resume=()=>{ const o=SV().run; if(!o) return false; if(DG.W) DG.leaveRoom(); const p=DG.P=JSON.parse(JSON.stringify(o)); rs=U.rng(1); rs.set(p.rs); DG.H=null; DG.restat(); if(p.stage==='open'){ gate(); opening(); } else if(p.stage==='room'&&p.room&&p.room.t!=='gate') R.enter(p.node,1); else { gate(); R.pend(()=>R.openMap()); } return true; };
const relicIt=(id,x)=>{ const q=DG.RELICS[id]; return Object.assign({ic:q.ic,c:['','#d9c7a4','#7fd0ff','#ffcf5a','#ff9a6a'][q.r],name:q.n,desc:q.d,tag:['','普通聖物','稀有聖物','傳說聖物','王的聖物'][q.r]},x); };
R.relicIt=relicIt;
function opening(){ const p=P(); if(!p.open){ const l=[]; const r=R.rollRelics(1,1)[0]; l.push({k:'relic',id:r}); l.push(U.pick([{k:'hp'},{k:'coin'},{k:'mat'}],rnd)); l.push(U.pick([{k:'boon'},{k:'affix'},{k:'roll'}],rnd)); p.open=l; R.save(); }
  const T={hp:['heart','#ff8a8a','吃飽再走','生命上限 +15，回滿'],coin:['coin','#ffd45a','一袋沙幣','沙幣 +60'],mat:['ore','#e09a5a','一包銅砂','銅砂 +5，走到鍛造爐就可以升兩級'],boon:['incense','#ffb27a','先拜一下','馬上得到一個加護'],affix:['anvil','#ff9a4a','武器上的字','武器附刻一條詞條'],roll:['dice','#b9a4ff','三顆骰子','重抽次數 +2，破地圖 +1']};
  const go=()=>{ p.stage='map'; p.open=null; if(tal('start')&&!p.st2){ p.st2=1; p.pend.unshift('start'); } R.save(); R.pend(()=>R.openMap()); };
  UI().pick({title:'守日獅',sub:'「又一個要進去的。拿一樣走，別在門口擋著。」',ic:'sun',c:'#ffd45a',items:p.open.map(o=>o.k==='relic'?relicIt(o.id):{ic:T[o.k][0],c:T[o.k][1],name:T[o.k][2],desc:T[o.k][3]}),force:1},i=>{ const o=p.open[i]; if(o.k==='relic') R.addRelic(o.id); else if(o.k==='hp'){ g.maxHp(15); p.hp=p.maxHp; } else if(o.k==='coin') g.coin(60); else if(o.k==='mat') g.mat('cu',5); else if(o.k==='boon') g.then('boon'); else if(o.k==='affix') g.addAffix(); else { p.reroll+=2; g.shard(1); } snd('relic'); go(); }); }

/* ---------- 走到下一間 ---------- */
R.openMap=()=>{ const p=P(); p.stage='map'; R.save(); if(p.row>=ROWS-1){ UI().map({boss:1},()=>R.enter('boss')); return; } UI().map({secret:(p.shard|0)>=3},i=>R.enter(i)); };
R.enter=(i,again)=>{ const p=P(); let t; if(i==='secret'){ p.shard-=3; p.room={t:'secret'}; } else if(!again){ if(i==='boss'){ p.row=ROWS; p.node=0; p.room={t:'boss'}; } else { p.row++; p.node=i; p.path.push(i); const q=p.map.rows[p.row][i]; p.room={t:q.t,rw:q.rw}; } p.rooms++; p.room.seed=(rnd()*1e9)|0; if(p.room.t==='event') p.room.ev=pickEv(); } if(!p.room.seed) p.room.seed=(rnd()*1e9)|0; t=p.room.t; p.stage='room'; p.pend=p.pend||[]; R.save(); R.doors=0;
  UI().close&&UI().close(); const L=DG.layout(t,p.floor,Math.max(0,p.row),p.room); if(p.room.done){ L.done=1; L.waves=[]; L.haz=[]; L.boss=null; } L.floor=p.floor; L.row=Math.max(0,p.row); L.t=t; DG.enter(L,p); DG.onEnter&&DG.onEnter(L); DG.roomGo(t,L); };
const pickEv=()=>{ const p=P(); let l=DG.EVENTS.filter(e=>!p.ev.includes(e.k)&&!(e.k==='delivery'&&p.floor>1)&&!(e.k==='wall'&&!p.boons.length)); if(!l.length){ p.ev=[]; l=DG.EVENTS; } const e=U.pick(l,rnd); p.ev.push(e.k); return e.k; };

/* 打完了 */
/* 今日之門：每天一個，全部的人同一把武器、同一條路線，研究和怪物卡都不算；每天第一次打贏每一層的王有古金 */
R.dayW=()=>{ let h=7; for(const c of U.day()) h=(h*31+c.charCodeAt(0))>>>0; return {seed:h%2000000000+1,w:DG.WORDER[h%6]}; }; R.DAYG=[15,25,40];
R.startDaily=()=>{ const q=R.dayW(); R.start({w:q.w,seed:q.seed,heat:2,pure:true,reroll:1,daily:U.day()}); };
DG.onClear=()=>{ const p=P(), w=DG.W, t=p.room.t; if(p.room.done) return; if(t==='boss'&&p.daily&&!DG.sim){ const s=SV(); if(!s.dl||s.dl.d!==p.daily) s.dl={d:p.daily,f:0,fl:0}; if(!(s.dl.f&1<<p.floor)){ s.dl.f|=1<<p.floor; s.dl.fl=Math.max(s.dl.fl|0,p.floor+1); s.gold+=R.DAYG[p.floor]; UI().toast('今日之門　古金 +'+R.DAYG[p.floor],'gold'); } } p.gold+=t==='boss'?[26,42,75][p.floor]:t==='elite'?8:t==='trial'?0:3; if(t==='trial'){ DG.trialNext(); return; } if(w.rnd()<.3) g.drop('cu',DG.H.x,DG.H.z,1);
  if(t==='boss'){ g.mat('cu',3); g.mat('ob',2); g.mat('au',1); g.then('boon'); p.bl=.5; p.room.rwq={k:'big'}; } else if(t==='elite'){ g.mat('cu',2); if(rnd()<.6) g.mat('ob',1); g.coin(10); g.then('level'); p.room.rwq={k:'relic3'}; } else p.room.rwq=p.room.rw||{k:'coin'}; p.room.done=1; R.save(); R.settle(); };
/* 這間已經清完：把還沒拿的拿完，再開門。中途關掉再回來也是從這裡接，不會重複拿、也不會不見 */
const fin=()=>{ if(P().room.t==='boss') stairs(); else R.open(); };
R.settle=()=>{ const q=P().room.rwq; if(q) R.reward(q,fin); else R.pend(fin); };
/* 獎勵：先出現在房間裡，走過去就拿 */
R.reward=(rw,cb)=>{ const c=rw.k==='boon'?DG.GODS[rw.g]:DG.REWARD[rw.k==='relic3'||rw.k==='big'?'relic':rw.k]; const h=DG.H, q=Math.hypot(h.x,h.z)||1, s=DG.freeSpot(h.x-h.x/q*Math.min(q,2.4),h.z-h.z/q*Math.min(q,2.4)); DG.useAt({x:s.x,z:s.z,r:1.25,auto:1,ic:c.ic,c:c.c,orb:1,label:c.n,fn:()=>{ R.take(rw,()=>{ P().room.rwq=null; R.save(); R.pend(cb); }); }}); };
R.open=()=>{ P().stage='map'; R.save(); DG.openDoor(()=>R.openMap()); };
R.openStay=()=>{ DG.openDoor(()=>R.openMap()); if(P().pend.length) R.pend(()=>{}); }; /* 商店、爐子：門一開始就開著，但是離開再回來還在這一間 */
const stairs=()=>{ const p=P(); if(p.floor>=2){ R.finish(true); return; } p.stage='map'; p.floor++; p.row=-1; SV().st.floor=Math.max(SV().st.floor,p.floor); g.heal(p.maxHp*.4); R.genMap(p.floor); R.save(); DG.openDoor(()=>{ UI().floor?UI().floor(p.floor,()=>R.openMap()):R.openMap(); },'下樓'); };
R.take=(rw,cb)=>{ const p=P(); snd('pick'); if(rw.k==='boon') R.boon(rw.g,cb); else if(rw.k==='level') R.level(cb); else if(rw.k==='coin'){ const n=g.coin(38+p.floor*10+((rnd()*14)|0)); UI().toast('沙幣 +'+n,'coin'); cb(); } else if(rw.k==='mat'){ const n=2+((rnd()*2)|0), o=rnd()<.45+p.floor*.2?1:0; g.mat('cu',n); if(o) g.mat('ob',o); UI().toast('銅砂 +'+n+(o?'、黑曜石 +'+o:''),'ore'); cb(); } else if(rw.k==='hp'){ g.maxHp(12); g.heal(12,1); UI().toast('生命上限 +12','heart'); cb(); }
  else if(rw.k==='relic') pickRelic(R.rollRelics(2),'聖物','拿一樣',cb); else if(rw.k==='relic3') pickRelic(R.rollRelics(3),'菁英留下的東西','拿一樣',cb); else if(rw.k==='big'){ const have=p.relics.map(r=>r.id), l=U.shuffle(Object.keys(DG.RELICS).filter(k=>DG.RELICS[k].r===4&&!have.includes(k)),rnd).slice(0,3); pickRelic(l,'王的聖物','力量很大，但是有代價。可以不拿',cb,1); } else cb(); };
R.pend=cb=>{ const p=P(); p.pend=p.pend||[]; const k=p.pend[0]; if(!k){ cb(); return; } const n=()=>{ p.pend.shift(); R.save(); R.pend(cb); }; if(k==='boon'){ const G=p.off&&p.off.pd?p.off.god:p.bg||rwBoon([]).g; p.bg=null; R.boon(G,n,1); } else if(k==='start') pickRelic(R.rollRelics(3,1),'行前準備','小砂把你的背包打開，叫你先挑一樣',n); else if(k==='level') R.level(n); else if(k==='branch') R.branch(n); else if(k==='relic') pickRelic(R.rollRelics(2),'聖物','拿一樣',n); else n(); };

/* ---------- 加護 ---------- */
const val=b=>DG.boonV(b); const rnum=v=>typeof v==='number'?Math.round(v*1000)/1000:v;
R.boonIt=(b,x)=>{ const B=DG.BOONS[b.id], G=DG.GODS[B.g]; const my=x&&'warn' in x?Object.values(DG.BOONS).filter(D=>D.duo&&(D.g===B.g||D.g2===B.g)&&!P().boons.some(q=>q.id===D.id)).map(D=>D.g===B.g?D.g2:D.g).find(o=>P().boons.some(q=>{ const Z=DG.BOONS[q.id]; return !Z.duo&&Z.g===o; })):0; return Object.assign({tip:my&&!B.duo?'可以跟'+DG.GODS[my].n+'湊雙神加護':'',ic:B.duo?DG.GODS[B.g2].ic:G.ic,c:G.c,name:B.n,desc:B.d(rnum(val(b))),tag:B.duo?`${G.n}＋${DG.GODS[B.g2].n}`:DG.SLOT[B.slot],tag2:B.duo?'雙神加護':DG.RAR[b.r].n,c2:B.duo?'#ffe27a':DG.RAR[b.r].c,lv:b.lv||1},x); };
const rar=()=>{ const l=tal('luck')*.06+P().floor*.05+(P().bl||0), k=rnd(); return k<.05+l*.5?2:k<.3+l*1.5?1:0; };
R.offer=(god,n)=>{ const p=P(), have=new Map(p.boons.map(b=>[b.id,b])), slot={}; for(const b of p.boons){ const B=DG.BOONS[b.id]; if(B.slot!=='p') slot[B.slot]=b; } let l=Object.values(DG.BOONS).filter(B=>B.g===god&&!B.duo&&!have.has(B.id)); const out=[]; const gods=new Set(p.boons.filter(b=>!DG.BOONS[b.id].duo).map(b=>DG.BOONS[b.id].g)); const du=Object.values(DG.BOONS).filter(B=>B.duo&&!have.has(B.id)&&(B.g===god||B.g2===god)&&gods.has(B.g)&&gods.has(B.g2)); if(du.length&&p.boons.length>=4&&rnd()<.38) out.push({id:U.pick(du,rnd).id,r:2,lv:1});
  while(out.length<n&&l.length){ const B=U.weigh(l,B=>B.slot==='p'?1:slot[B.slot]?.28:p.boons.length<4?1.7:1.2,rnd); l=l.filter(x=>x!==B); const o=slot[B.slot]; out.push({id:B.id,r:B.slot!=='p'&&o?Math.max(rar(),Math.min(2,o.r+(rnd()<.6?1:0))):rar(),lv:1,sw:B.slot!=='p'&&o?o.id:null}); } return out; };
R.addBoon=o=>{ const p=P(); if(o.sw) p.boons=p.boons.filter(b=>b.id!==o.sw); p.boons.push({id:o.id,r:o.r,lv:o.lv||1}); if(!DG.sim) SV().dex.b[o.id]=1; DG.restat(); };
R.boon=(god,cb,pd)=>{ const p=P(), G=DG.GODS[god], n=3+(DG.ST.pick|0); pd=pd?1:0; if(!p.off||p.off.god!==god||(p.off.pd|0)!==pd){ p.off={god,pd,l:R.offer(god,n)}; R.save(); } const show=()=>UI().pick({title:G.n,sub:G.s,say:U.pick(G.hi),ic:G.ic,c:G.c,god,items:p.off.l.map(o=>R.boonIt(o,{warn:o.sw?`會換掉「${DG.BOONS[o.sw].n}」`:''})),reroll:p.reroll,onReroll:()=>{ p.reroll--; p.off={god,pd,l:R.offer(god,n)}; R.save(); show(); },skip:'先不用（+15 沙幣）'},i=>{ const o=i>=0?p.off.l[i]:null; p.off=null; p.bl=0; if(o){ R.addBoon(o); snd('relic'); } else g.coin(15); cb(); }); show(); };
R.level=cb=>{ const p=P(), l=p.boons.filter(b=>!DG.BOONS[b.id].duo&&(b.lv||1)<5); if(!l.length){ g.coin(30); UI().toast(p.boons.length?'加護都滿級了，換成沙幣 +30':'還沒有加護，換成沙幣 +30','coin'); cb(); return; } const c=U.shuffle(l,rnd).slice(0,3+(DG.ST.pick|0)); UI().pick({title:'香火',sub:'選一個加護升一級',ic:'incense',c:'#ffb27a',items:c.map(b=>{ const B=DG.BOONS[b.id], n={id:b.id,r:b.r,lv:(b.lv||1)+1}; return R.boonIt(n,{was:B.d(rnum(val(b)))}); }),force:1},i=>{ c[i].lv=(c[i].lv||1)+1; DG.restat(); snd('level'); cb(); }); };

/* ---------- 聖物 ---------- */
R.rollRelics=(n,mx)=>{ const p=P(), have=p.relics.map(r=>r.id); const l=Object.values(DG.RELICS).filter(r=>r.r<4&&(!mx||r.r<=mx)&&!have.includes(r.id)), out=[]; while(out.length<n&&l.length){ const r=U.weigh(l,r=>[0,10,6.5+p.floor,2+p.floor][r.r],rnd); l.splice(l.indexOf(r),1); out.push(r.id); } return out; };
R.addRelic=id=>{ const p=P(), b={id}; p.relics.push(b); DG.restat(); const q=DG.RELICS[id]; if(q.get) q.get({g,b}); if(!DG.sim) SV().dex.r[id]=1; };
function pickRelic(l,title,sub,cb,skip){ if(!l.length){ g.coin(60); cb(); return; } UI().pick({title,sub,ic:'relic',c:'#9fe0c8',items:l.map(id=>relicIt(id)),skip:skip?'都不要':null,force:!skip},i=>{ if(i>=0){ R.addRelic(l[i]); snd('relic'); } cb(); }); } R.pickRelic=pickRelic;
g.giveRelic=t=>{ const id=R.rollRelics(1)[0]; if(!id){ g.coin(50); return t+' 50 沙幣。'; } R.addRelic(id); return `${t}「${DG.RELICS[id].n}」（${DG.RELICS[id].d}）。`; };
const tradeA=()=>{ const p=P(), l=p.relics.filter(r=>DG.RELICS[r.id].r<3); let a=l.find(r=>r.id===p.room.tr); if(!a&&l.length){ a=U.pick(l,rnd); p.room.tr=a.id; } return a; }; g.tradeName=()=>{ const a=tradeA(); return a?DG.RELICS[a.id].n:''; };
g.tradeRelic=()=>{ const p=P(), a=tradeA(), ra=DG.RELICS[a.id].r; p.relics.splice(p.relics.indexOf(a),1); const have=p.relics.map(r=>r.id).concat(a.id), c=Object.values(DG.RELICS).filter(r=>r.r===ra+1&&!have.includes(r.id)); const b=c.length?U.pick(c,rnd).id:R.rollRelics(1)[0]; R.addRelic(b); return `他收下「${DG.RELICS[a.id].n}」，把「${DG.RELICS[b].n}」放在你手上（${DG.RELICS[b].d}）。`; };
/* ---------- 鍛造 ---------- */
g.addAffix=(q)=>{ const p=P(); if(p.affix.length>=3) return ''; const l=Object.keys(DG.AFFIX).filter(k=>!p.affix.some(a=>a.k===k)), k=U.pick(l,rnd), A=DG.AFFIX[k], v=A.v[0]+(A.v[1]-A.v[0])*Math.pow(rnd(),q?.6:1.1); p.affix.push({k,v:k==='hp'?Math.round(v):Math.round(v*1000)/1000}); DG.restat(); return A.n+' '+R.affT(p.affix[p.affix.length-1]); };
R.affT=a=>{ const t=DG.AFFIX[a.k].f(a.v); return /^[+−]/.test(t)?t:'+'+t; };
R.cost=()=>{ const p=P(), c=Object.assign({},DG.FORGE[p.wlv]||{}); if(c.cu&&DG.ST.forge) c.cu=Math.max(1,c.cu-1); return c; };
R.can=c=>Object.keys(c).every(k=>k==='coin'?P().coin>=c[k]:(P().mat[k]|0)>=c[k]); R.pay=c=>{ for(const k in c) if(k==='coin') g.coin(-c[k]); else P().mat[k]-=c[k]; };
R.branch=cb=>{ const p=P(), W=DG.WEAPONS[p.w], i=p.fg.length; if(i>1||p.wlv<(i+1)*2){ cb(); return; } UI().pick({title:'刻上鍛紋',sub:`${W.n} +${(i+1)*2}　選一種，這一趟都有效`,ic:'anvil',c:'#ff9a4a',items:W.forge[i].map(f=>({ic:DG.WICON?DG.WICON[p.w]||'anvil':'anvil',c:'#ffb36a',name:f.n,desc:f.d})),force:1},k=>{ p.fg.push(W.forge[i][k].k); DG.restat(); snd('anvil'); cb(); }); };
/* ---------- 商店 ---------- */
R.price=n=>{ const p=P(); let k=1-DG.ST.shop; if(p.flags.camel) k-=.25; if((p.heat|0)>=7) k+=.2; return Math.max(5,Math.round(n*Math.max(.35,k)*(1+p.floor*.08)/5)*5); };
R.stock=()=>{ const p=P(), r=p.room; if(r.st) return r.st; const l=[]; for(const id of R.rollRelics(3)) l.push({k:'relic',id,p:[0,70,100,145][DG.RELICS[id].r]}); const gs=U.shuffle(Object.keys(DG.GODS),rnd).slice(0,2); for(const G of gs) l.push({k:'boon',g:G,p:60}); l.push({k:'heal',p:35}); l.push(rnd()<.5?{k:'cu',p:30}:{k:'ob',p:42}); l.push(rnd()<.55?{k:'level',p:55}:{k:'affix',p:50}); if(rnd()<.35) l.push({k:'shard',p:40}); r.st=l; R.save(); return l; };

R.buy=o=>{ if(o.k==='relic') R.addRelic(o.id); else if(o.k==='boon'){ P().off=null; P().pend.push('boon'); P().bg=o.g; } else if(o.k==='heal') g.heal(35); else if(o.k==='cu') g.mat('cu',3); else if(o.k==='ob') g.mat('ob',1); else if(o.k==='level') g.then('level'); else if(o.k==='affix') g.addAffix(1); else if(o.k==='shard') g.shard(1); };
/* ---------- 結束 ---------- */
DG.onDead=()=>{ g.later(1.5,()=>R.finish(false)); };
R.goldOf=(p,win)=>Math.round((p.gold+p.kills*.12+(win?60:0))*(1+(p.heat|0)*.15));
/* 在營地放棄上一趟：古金照算 */ R.drop=()=>{ const s=SV(), r=s.run; if(!r) return 0; const n=R.goldOf(r,false); s.gold+=n; s.st.kills+=r.kills|0; s.run=null; DG.save(1); return n; };
R.finish=win=>{ const p=P(), s=SV(); if(p.done) return; p.done=1; const gold=R.goldOf(p,win); let up=0; if(p.daily&&!DG.sim){ s.gold+=gold; s.st.kills+=p.kills; if(!s.dl||s.dl.d!==p.daily) s.dl={d:p.daily,f:0,fl:0}; if(win){ s.dl.t=s.dl.t?Math.min(s.dl.t,Math.round(p.time)):Math.round(p.time); } s.run=null; DG.save(1); } else if(!p.pure&&!DG.sim){ s.gold+=gold; s.st.kills+=p.kills; s.wm[p.w]=(s.wm[p.w]|0); s.wx=s.wx||{}; const x=(s.wx[p.w]|0)+p.rooms+(win?12:0); s.wx[p.w]=x; const l=Math.min(10,Math.floor(Math.sqrt(x/6))); if(l>(s.wm[p.w]|0)){ s.wm[p.w]=l; up=l; } s.st.floor=Math.max(s.st.floor,p.floor+(win?1:0)); if(win){ s.st.clears++; if((p.heat|0)>=(s.hmax|0)&&s.hmax<8){ s.hmax=(s.hmax|0)+1; p.newHeat=s.hmax; } if(!s.st.best||p.time<s.st.best) s.st.best=Math.round(p.time); } s.run=null; DG.save(1); DG.host&&DG.host.result&&DG.host.result({win,floor:p.floor+(win?1:0),heat:p.heat|0}); }
  UI().result({win,gold,up,p},()=>{ DG.leaveRoom(); DG.camp&&DG.camp(); }); };
R.quit=()=>{ R.finish(false); };
DG.gotCard=k=>{ const s=SV(), p=P(); const n=(s.cards[k]|0)+1; if(!DG.sim) s.cards[k]=n; p.cg.push(k); snd('relic'); UI().card&&UI().card(k,n); };
})();
