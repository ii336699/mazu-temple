/* 沙漠地下城：一趟的流程（第二版）。清完一間 → 三選一加持 → 偶爾有寶箱 → 選下一間。每層六間加一個王，三層。 */
(function(){
'use strict';
const DG=window.DG, U=DG.U, g=DG.G, AU=DG.AU, R=DG.RUN={};
const snd=k=>{ if(!DG.sim) AU.play(k); };
const P=()=>DG.P, UI=()=>DG.UI, SV=()=>DG.SV, tal=k=>P().pure?0:(SV().tal[k]|0);
const ROWS=6; R.ROWS=ROWS;
let rs=null; const rnd=()=>{ const v=rs(); P().rs=rs.state(); return v; }; R.rnd=rnd;

/* ---------- 下一間有哪些可以選 ---------- */
function rollRw(used){ const W={coin:24,mat:26,hp:16,relic:16,boon2:10}; const l=Object.keys(W).filter(k=>!used.includes(k)); return {k:U.weigh(l,k=>W[k],rnd)}; }
R.options=()=>{ const p=P(), r=p.row+1, heat=p.heat|0; if(r>=ROWS) return [{t:'boss',b:p.bosses[p.floor]}]; if(r===0) return [{t:'fight',rw:rollRw([])}];
  if(r===ROWS-1){ const l=['shop','forge','rest']; return U.shuffle(l,rnd).map(t=>({t})); }
  if(r===3) return U.shuffle([{t:'treasure'},{t:'event'},{t:rnd()<.5?'shop':'forge'}],rnd);
  const out=[], used=[]; const f=()=>{ const w=rollRw(used); used.push(w.k); return {t:'fight',rw:w}; }; out.push(f(),f()); if(r===1) out.push(rnd()<.5?{t:'event'}:f()); else out.push(rnd()<.62+heat*.05?{t:'elite',rw:{k:'relic'}}:{t:'treasure'}); return U.shuffle(out,rnd); };

/* ---------- 開始一趟 ---------- */
R.start=(o={})=>{ if(DG.W) DG.leaveRoom(); const s=SV(), seed=o.seed||((Math.random()*2**31)|0)+1; rs=U.rng(seed); const p=DG.P={v:2,seed,rs:0,floor:0,row:-1,next:null,hp:100,maxHp:0,hpAdd:0,coin:0,w:o.w||s.wsel,wlv:0,up:[],mat:{cu:0},boons:[],relics:[],extra:{},flags:{},reroll:0,heat:o.heat==null?(s.heat|0):o.heat,kills:0,took:0,got:0,time:0,en:0,vn:0,bub:0,pend:[],ev:[],rooms:0,stage:'open',pure:!!o.pure,gold:0,loot:[],bosses:DG.BOSS.map(l=>l[(rs()*l.length)|0])};
  if(o.bosses) p.bosses=o.bosses; if(!p.pure){ p.reroll=tal('reroll'); p.coin=25*tal('coin'); } else p.reroll=o.reroll||0; DG.H=null; DG.restat(); p.hp=p.maxHp; if(!DG.sim) s.st.runs++; gate(); R.save(); opening(); };
const gate=()=>{ const p=P(); p.room={t:'gate',seed:7,done:1}; const L={t:'gate',th:p.floor,hx:5.6,hz:6.2,seed:7+p.floor,doorN:1,calm:1,start:{x:0,z:2.9,ang:Math.PI},cor:[],haz:[],waves:[],obs:[{k:'pillar',x:-4,z:-4,r:.58},{k:'pillar',x:4,z:-4,r:.58}],floor:p.floor,row:0}; DG.enter(L,p); const w=DG.W; w.cleared=1; w.solid.push({x:0,z:-1.6,r:1.1}); if(!DG.sim){ let m=null; w.sphinx=()=>{ if(m) DG.V.free(m); m=DG.V.eventMesh('sphinx',p.floor); m.position.set(0,0,-1.6); w.g.add(m); }; w.sphinx(); } DG.onEnter&&DG.onEnter(L); };
R.save=()=>{ if(DG.sim) return; const p=P(); if(!p||p.done) SV().run=null; else SV().run=JSON.parse(JSON.stringify(p,(k,v)=>k[0]==='_'?undefined:v)); DG.save(); };
R.resume=()=>{ const o=SV().run; if(!o||o.v!==2) return false; if(DG.W) DG.leaveRoom(); const p=DG.P=JSON.parse(JSON.stringify(o)); rs=U.rng(1); rs.set(p.rs); DG.H=null; DG.restat(); if(p.stage==='open'){ gate(); opening(); } else if(p.stage==='room'&&p.room&&p.room.t!=='gate') R.enter(null,1); else { gate(); R.pend(()=>R.choose()); } return true; };
const relicIt=(id,x)=>{ const q=DG.RELICS[id]; return Object.assign({ic:q.ic,c:['','#d9c7a4','#7fd0ff','#ffcf5a','#ff9a6a'][q.r],name:q.n,desc:q.d,tag:['','聖物','稀有聖物','傳說聖物','王的聖物'][q.r]},x); };
R.relicIt=relicIt;
/* 進門先選一個加持 */
function opening(){ const p=P(); if(!p.pend.length&&!p.opened){ p.opened=1; if(tal('start')) p.pend.push('start'); p.pend.push('boon'); R.save(); } R.pend(()=>{ p.stage='map'; R.save(); R.choose(); }); }

/* ---------- 選下一間 ---------- */
R.roomIt=o=>{ const q=DG.ROOM[o.t]; if(o.t==='boss'){ const b=DG.MOBS[o.b]; return {ic:'mask',c:q.c,name:'王：'+b.n,desc:b.d}; } if(o.t==='fight'){ const w=DG.REWARD[o.rw.k]; return {ic:w.ic,c:w.c,name:'打怪',desc:'打完多拿：'+w.n}; } return {ic:q.ic,c:q.c,name:q.n,desc:q.d}; };
R.choose=()=>{ const p=P(); p.stage='map'; if(!p.next){ p.next=R.options(); } R.save(); const l=p.next, go=i=>{ const o=l[i<0?0:i]; const f=()=>R.enter(o); UI().fade?UI().fade(f):f(); }; if(l.length===1&&l[0].t!=='boss'){ go(0); return; } UI().pick({title:l[0].t==='boss'?'最後一間':'下一間去哪裡',sub:DG.FLOOR[p.floor].n+'　'+(p.row+2)+' / '+(ROWS+1),ic:'map',c:'#ffe0a0',kind:'door',items:l.map(R.roomIt),force:1},go); };
R.enter=(o,again)=>{ const p=P(); if(!again){ p.row++; p.next=null; p.room=Object.assign({},o,{seed:(rnd()*1e9)|0}); p.rooms++; if(o.t==='event') p.room.ev=pickEv(); } const t=p.room.t; p.stage='room'; p.pend=p.pend||[]; R.save(); UI().close&&UI().close(); const L=DG.layout(t,p.floor,Math.max(0,p.row),p.room); if(p.room.done){ L.done=1; L.waves=[]; L.haz=[]; L.boss=null; } L.floor=p.floor; L.row=Math.max(0,p.row); L.t=t; DG.enter(L,p); DG.onEnter&&DG.onEnter(L); DG.roomGo(t,L); };
const pickEv=()=>{ const p=P(); let l=DG.EVENTS.filter(e=>!p.ev.includes(e.k)&&!(e.k==='delivery'&&(p.floor>1||p.bosses[2]!=='mask'))); if(!l.length){ p.ev=[]; l=DG.EVENTS; } const e=U.pick(l,rnd); p.ev.push(e.k); return e.k; };

/* ---------- 打完了 ---------- */
/* 寶箱：王一定有，菁英四成五，一般一成六；難度越高越容易 */
const chestP=t=>t==='boss'?1:(t==='elite'?.45:.16)+(P().heat|0)*.03;
DG.onClear=()=>{ const p=P(), w=DG.W, t=p.room.t; if(p.room.done) return; p.gold+=t==='boss'?[26,42,75][p.floor]:t==='elite'?9:4; const q=p.pend; p.room.done=1;
  if(t==='boss'){ g.mat('cu',4); if(p.floor<2) q.push('big','boon'); } else { const rw=(p.room.rw||{k:'coin'}).k; if(t==='elite'){ g.mat('cu',3); g.coin(15); q.push('relic3'); } else if(rw==='relic') q.push('relic'); else if(rw==='boon2') q.push('boon'); else { const s=give(rw); g.later(.2,()=>UI().toast(s[0],s[1])); } q.push('boon'); }
  if(rnd()<chestP(t)) p.room.ch=1; R.save(); UI().clear&&UI().clear(t); g.later(DG.sim?.05:1.15,()=>R.settle()); };
const give=k=>{ const p=P(); if(k==='coin') return ['沙幣 +'+g.coin(42+p.floor*12+((rnd()*14)|0)),'coin']; if(k==='mat'){ const n=4+((rnd()*2)|0); g.mat('cu',n); return ['礦石 +'+n,'ore']; } g.maxHp(12); g.heal(12,1); return ['生命上限 +12','heart']; };
/* 還沒拿的先拿完，寶箱沒開的擺出來，再開門。中途關掉再回來也是從這裡接 */
R.settle=()=>R.pend(()=>{ const p=P(); if(p.room.t==='boss'&&!p.room.dn){ stairs(); return; } if(p.room.ch===1) DG.spawnChest(); R.open(); });
R.open=()=>{ DG.openDoor(()=>R.choose()); };
R.openStay=()=>{ DG.openDoor(()=>R.choose()); if(P().pend.length) R.pend(()=>{}); };
const stairs=()=>{ const p=P(); if(p.room.ch===1) DG.spawnChest(); if(p.floor>=2){ DG.openDoor(()=>R.finish(true),'走出去'); return; } DG.openDoor(()=>{ p.floor++; p.row=-1; p.next=null; p.stage='map'; p.room={t:'gate',done:1}; SV().st.floor=Math.max(SV().st.floor,p.floor); g.heal(p.maxHp*.4); DG.hook('floor'); R.save(); const go=()=>R.pend(()=>R.choose()); UI().floor?UI().floor(p.floor,go):go(); },'下樓'); };
R.pend=cb=>{ const p=P(); p.pend=p.pend||[]; const k=p.pend[0]; if(!k){ cb(); return; } const n=()=>{ p.pend.shift(); R.save(); R.pend(cb); }; if(k==='boon') R.boon(n); else if(k==='start') pickRelic(R.rollRelics(3,1),'行前準備','先挑一樣聖物帶下去',n); else if(k==='branch') R.branch(n); else if(k==='relic') pickRelic(R.rollRelics(2),'聖物','拿一樣',n); else if(k==='relic3') pickRelic(R.rollRelics(3),'菁英留下的聖物','拿一樣',n); else if(k==='big'){ const have=p.relics.map(r=>r.id), l=U.shuffle(Object.keys(DG.RELICS).filter(k=>DG.RELICS[k].r===4&&!have.includes(k)),rnd).slice(0,3); pickRelic(l,'王的聖物','很強，但是有代價。可以不拿',n,1); } else n(); };

/* ---------- 加持：過關三選一 ---------- */
R.boonIt=(o,x)=>{ const B=DG.BOONS[o.id], G=DG.GODS[B.g], p=P(), lv=o.lv||1; const own=p.boons.find(b=>b.id===o.id), num=l=>(B.cd?`每 ${B.cd} 秒，`:'')+B.f(B.v[l-1],own||{}); return Object.assign({ic:B.ic,c:B.duo?'#ffe27a':G.c,name:B.n,god:B.duo?G.n+'＋'+DG.GODS[B.g2].n:G.n,type:B.duo?'合體':DG.TYPE[B.t].n,tc:B.duo?'#b5382c':DG.TYPE[B.t].c,desc:B.d,num:B.duo?`「${DG.BOONS[B.need[0]].n}」和「${DG.BOONS[B.need[1]].n}」合起來`:num(lv),was:o.up?num(lv-1):'',lv,mx:B.mx,up:!!o.up},x); };
R.offer=n=>{ const p=P(), have=new Map(p.boons.map(b=>[b.id,b])), out=[], S=DG.ST; const own=p.boons.filter(b=>!DG.BOONS[b.id].duo).length;
  const du=Object.values(DG.BOONS).filter(B=>B.duo&&!have.has(B.id)&&B.need.every(q=>have.has(q))); if(du.length&&rnd()<.6) out.push({id:U.pick(du,rnd).id,lv:1});
  const l=[]; for(const B of Object.values(DG.BOONS)){ if(B.duo) continue; const h=have.get(B.id); if(h){ if(h.lv<B.mx) l.push([{id:B.id,lv:h.lv+1,up:1},1.75*(B.w||1)]); } else if(own<14){ let w=B.w||1; if(B.id==='cdmg'&&S.crit<.12) continue; if(B.id==='cast'&&!DG.CASTS.length) continue; if(B.id==='rich'||B.id==='deal') w=.6; if(own<3&&B.t==='p') w*=.5; l.push([{id:B.id,lv:1},w]); } }
  while(out.length<n&&l.length){ const q=U.weigh(l,q=>q[1],rnd); l.splice(l.indexOf(q),1); out.push(q[0]); }
  /* 第一次選：一定看得到一個會自己放的法術 */ if(!own&&!out.some(o=>DG.BOONS[o.id].t==='s')){ const q=l.filter(q=>DG.BOONS[q[0].id].t==='s'); if(q.length) out[out.length-1]=U.pick(q,rnd)[0]; } return out; };
R.addBoon=o=>{ const p=P(), h=p.boons.find(b=>b.id===o.id); if(h) h.lv=o.lv; else p.boons.push({id:o.id,lv:o.lv||1}); if(!DG.sim) SV().dex.b[o.id]=1; DG.restat(); DG.hook('boon'); };
R.boon=cb=>{ const p=P(), n=3+(DG.ST.pick|0); if(!p.off||p.off.v!==2){ p.off={v:2,l:R.offer(n)}; R.save(); } if(!p.off.l.length){ p.off=null; g.coin(40); UI().toast('加持都滿級了，沙幣 +40','coin'); cb(); return; } const show=()=>UI().pick({title:'選一個加持',sub:'這一趟都有效',ic:'incense',c:'#ffd45a',kind:'boon',items:p.off.l.map(o=>R.boonIt(o)),reroll:p.reroll,onReroll:()=>{ p.reroll--; p.off={v:2,l:R.offer(n)}; R.save(); show(); },skip:'都不要（沙幣 +20）'},i=>{ const o=i>=0?p.off.l[i]:null; p.off=null; if(o){ R.addBoon(o); snd('relic'); } else g.coin(20); cb(); }); show(); };

/* ---------- 聖物 ---------- */
R.rollRelics=(n,mx)=>{ const p=P(), have=p.relics.map(r=>r.id); const l=Object.values(DG.RELICS).filter(r=>r.r<4&&(!mx||r.r<=mx)&&!have.includes(r.id)), out=[]; while(out.length<n&&l.length){ const r=U.weigh(l,r=>[0,8,6+p.floor*2,3+p.floor*2][r.r],rnd); l.splice(l.indexOf(r),1); out.push(r.id); } return out; };
R.addRelic=id=>{ const p=P(), b={id}; p.relics.push(b); DG.restat(); const q=DG.RELICS[id]; if(q.get) q.get({g,b}); if(!DG.sim) SV().dex.r[id]=1; };
function pickRelic(l,title,sub,cb,skip){ if(!l.length){ g.coin(60); cb(); return; } UI().pick({title,sub,ic:'relic',c:'#9fe0c8',kind:'relic',items:l.map(id=>relicIt(id)),skip:skip?'都不要':null,force:!skip},i=>{ if(i>=0){ R.addRelic(l[i]); snd('relic'); } cb(); }); } R.pickRelic=pickRelic;
g.giveRelic=t=>{ const id=R.rollRelics(1)[0]; if(!id){ g.coin(50); return t+' 50 沙幣。'; } R.addRelic(id); return `${t}「${DG.RELICS[id].n}」（${DG.RELICS[id].d}）。`; };
const tradeA=()=>{ const p=P(), l=p.relics.filter(r=>DG.RELICS[r.id].r<3); let a=l.find(r=>r.id===p.room.tr); if(!a&&l.length){ a=U.pick(l,rnd); p.room.tr=a.id; } return a; }; g.tradeName=()=>{ const a=tradeA(); return a?DG.RELICS[a.id].n:''; };
g.tradeRelic=()=>{ const p=P(), a=tradeA(), ra=DG.RELICS[a.id].r; p.relics.splice(p.relics.indexOf(a),1); const have=p.relics.map(r=>r.id).concat(a.id), c=Object.values(DG.RELICS).filter(r=>r.r===ra+1&&!have.includes(r.id)); const b=c.length?U.pick(c,rnd).id:R.rollRelics(1)[0]; R.addRelic(b); return `他收下「${DG.RELICS[a.id].n}」，把「${DG.RELICS[b].n}」放在你手上（${DG.RELICS[b].d}）。`; };

/* ---------- 鍛造、商店 ---------- */
R.cost=()=>Math.max(1,(DG.FORGE[P().wlv]||0)-(DG.ST.forge?1:0)); R.can=()=>P().wlv<5&&(P().mat.cu|0)>=R.cost(); R.pay=()=>{ P().mat.cu-=R.cost(); };
R.branch=cb=>{ const p=P(), W=DG.WEAPONS[p.w], i=p.up.length; if(i>1||p.wlv<(i+1)*2){ cb(); return; } UI().pick({title:'改造'+W.n,sub:'選一種，這一趟都有效',ic:'anvil',c:'#ff9a4a',kind:'up',items:W.up[i].map(f=>({ic:(DG.WICON||{})[p.w],c:'#ffb36a',name:f.n,desc:f.d})),force:1},k=>{ p.up.push(k); DG.restat(); snd('anvil'); cb(); }); };
R.price=n=>{ const p=P(); let k=1-DG.ST.shop; if(p.flags.camel) k-=.25; return Math.max(5,Math.round(n*Math.max(.35,k)*(1+p.floor*.1)/5)*5); };
R.stock=()=>{ const p=P(), r=p.room; if(r.st) return r.st; const l=R.rollRelics(3).map(id=>({k:'relic',id,p:[0,65,95,140][DG.RELICS[id].r]})); l.push({k:'boon',p:70},{k:'heal',p:35},{k:'cu',p:40}); r.st=l; R.save(); return l; };
R.buy=o=>{ if(o.k==='relic') R.addRelic(o.id); else if(o.k==='boon'){ P().off=null; P().pend.push('boon'); } else if(o.k==='heal') g.heal(40); else g.mat('cu',4); };
R.spend=n=>{ g.coin(-n); if(DG.HK.spend.length) DG.hook('spend',{n}); };

/* ---------- 結束 ---------- */
DG.onDead=()=>{ g.later(1.5,()=>R.finish(false)); };
R.goldOf=(p,win)=>Math.round((p.gold+p.kills*.08+(win?60:0))*(1+(p.heat|0)*.2));
R.drop=()=>{ const s=SV(), r=s.run; if(!r) return 0; const n=R.goldOf(r,false); s.gold+=n; s.st.kills+=r.kills|0; s.run=null; DG.save(1); return n; };
R.finish=win=>{ const p=P(), s=SV(); if(p.done) return; p.done=1; const gold=R.goldOf(p,win); if(!p.pure&&!DG.sim){ s.gold+=gold; s.st.kills+=p.kills; s.st.floor=Math.max(s.st.floor,p.floor+(win?1:0)); if(win){ s.st.clears++; if((p.heat|0)>=(s.hmax|0)&&s.hmax<DG.HEAT.length-1){ s.hmax=(s.hmax|0)+1; p.newHeat=s.hmax; } if(!s.st.best||p.time<s.st.best) s.st.best=Math.round(p.time); } s.run=null; DG.save(1); DG.host&&DG.host.result&&DG.host.result({win,floor:p.floor+(win?1:0),heat:p.heat|0}); }
  UI().result({win,gold,p},()=>{ DG.leaveRoom(); DG.camp&&DG.camp(); }); };
R.quit=()=>{ R.finish(false); };
})();
