/* 沙漠地下城：資料表（法器、加持、聖物、怪物、王、永久升級、房間、奇遇）。數字都在這裡，改平衡只動這個檔。
   第二版（12/25 主委「發射子彈法術那種 不是近身的…技能說明要簡單明瞭」）：說明一律一句話，數字另外放。 */
(function(){
'use strict';
const DG=window.DG=window.DG||{};
const pct=v=>Math.round(v*100)+'%', SP=20; DG.SPELL=SP; /* 法術的基本傷害 */
const dm=v=>Math.round(SP*v);

/* ---------- 法器：全部自己射 ---------- */
/* atk 一顆的傷害、rate 幾秒射一次、cnt 幾顆、sp 飛多快、r 多大、l 射多遠、kind 長相。s 裡的是子彈的特性（跟加持同一套） */
DG.WEAPONS={
  incense:{n:'香火杖',d:'直直射出光彈，最好上手',atk:14,rate:.33,cnt:1,sp:16,r:.3,l:11,kind:'light',c:'#ffd76a',free:1,s:{},
    up:[[{n:'雙管',d:'每次多射 1 顆',s:{shots:1}},{n:'穿透',d:'子彈多穿過 2 隻怪物',s:{pierce:2}}],[{n:'爆裂',d:'子彈打中會爆炸',s:{boomB:.5}},{n:'連發',d:'射得快四成',s:{aspd:.4}}]]},
  talis:{n:'平安符',d:'符紙會自己轉彎追怪物',atk:16,rate:.44,cnt:1,sp:11,r:.34,l:13,kind:'talis',c:'#ffe48a',free:1,s:{homeB:6},
    up:[[{n:'一疊符',d:'每次多射 1 張',s:{shots:1}},{n:'定身符',d:'一成五機率讓怪物停住',s:{stunB:.15}}],[{n:'連環符',d:'打中會裂成兩張小的',s:{splitN:2}},{n:'火符',d:'怪物會著火',s:{burnB:.8}}]]},
  gourd:{n:'火葫蘆',d:'一次噴出五團火，越近越痛',atk:10.5,rate:.6,cnt:5,sprd:.17,sp:13,r:.32,l:7.4,kind:'fire',c:'#ff8a3a',free:1,s:{},
    up:[[{n:'大口',d:'每次多噴 2 團',s:{shots:2}},{n:'長頸',d:'噴得遠五成',s:{range:.5}}],[{n:'烈酒',d:'怪物會著火',s:{burnB:.7}},{n:'炸酒',d:'火團打中會爆炸',s:{boomB:.4}}]]},
  flag:{n:'雷令旗',d:'雷球打中會跳到旁邊兩隻',atk:15,rate:.46,cnt:1,sp:15,r:.32,l:11,kind:'bolt',c:'#c7b0ff',cost:80,s:{chainN:2,chainM:.45},
    up:[[{n:'多跳',d:'再多跳 2 隻',s:{chainN:2}},{n:'麻痺',d:'一成五機率讓怪物停住',s:{stunB:.15}}],[{n:'雙雷',d:'每次多射 1 顆',s:{shots:1}},{n:'高壓',d:'子彈傷害 +45%',s:{bul:.45}}]]},
  vase:{n:'淨水瓶',d:'大顆水球，穿過所有怪物',atk:26,rate:.74,cnt:1,sp:9,r:.62,l:12,kind:'water',c:'#7fdcf2',cost:120,s:{pierce:99},
    up:[[{n:'大瓶',d:'水球大四成',s:{size:.4}},{n:'冰水',d:'怪物會走很慢',s:{slowB:.4}}],[{n:'兩瓶',d:'每次多射 1 顆',s:{shots:1}},{n:'急流',d:'射得快四成',s:{aspd:.4}}]]},
  wheel:{n:'日輪',d:'飛出去再飛回來，兩趟都會打到',atk:17.5,rate:.76,cnt:1,sp:14,r:.5,l:8.5,kind:'wheel',c:'#ffb63a',cost:160,s:{pierce:99},back:1,
    up:[[{n:'雙輪',d:'每次多丟 1 個',s:{shots:1}},{n:'大輪',d:'飛輪大四成',s:{size:.4}}],[{n:'快手',d:'射得快四成',s:{aspd:.4}},{n:'燒紅',d:'怪物會著火',s:{burnB:.7}}]]},
  compass:{n:'羅盤',d:'往八個方向一起射',atk:13,rate:.6,cnt:8,sp:12,r:.28,l:8.5,kind:'star',c:'#8ff0d8',cost:200,around:1,s:{},
    up:[[{n:'十二方',d:'變成十二個方向',s:{around:4}},{n:'穿透',d:'子彈多穿過 2 隻怪物',s:{pierce:2}}],[{n:'轉快點',d:'射得快四成',s:{aspd:.4}},{n:'彈牆',d:'子彈碰到牆會彈回來 2 次',s:{bounce:2}}]]},
  brush:{n:'朱砂筆',d:'墨彈打中會裂成三顆小的',atk:16,rate:.48,cnt:1,sp:14,r:.34,l:10.5,kind:'ink',c:'#ff6a5a',cost:240,s:{splitN:3},
    up:[[{n:'潑墨',d:'再多裂 2 顆',s:{splitN:2}},{n:'重筆',d:'子彈傷害 +35%',s:{bul:.35}}],[{n:'雙管筆',d:'每次多射 1 顆',s:{shots:1}},{n:'點睛',d:'兩成五機率打出兩倍傷害',s:{crit:.25}}]]}
};
DG.WORDER=['incense','talis','gourd','flag','vase','wheel','compass','brush'];
/* 鍛造：每升一級傷害多一成八；+2 和 +4 可以選一種改造 */
DG.FORGE=[3,4,6,8,10]; DG.WUP=.18;

/* ---------- 神明加持 ---------- */
const G=DG.GODS={
  mazu:{n:'媽祖',s:'保命',c:'#63cdea',ic:'wave'}, guan:{n:'關聖帝君',s:'傷害',c:'#ef6a4c',ic:'blade'}, tiger:{n:'虎爺',s:'子彈變多',c:'#f5ac3d',ic:'claw'},
  yue:{n:'月老',s:'會追人',c:'#ff86b6',ic:'thread'}, wen:{n:'文昌帝君',s:'兩倍傷害',c:'#97a7ff',ic:'brush'}, cai:{n:'財神',s:'錢',c:'#ffd658',ic:'ingot'},
  lei:{n:'雷公',s:'打雷',c:'#c7b0ff',ic:'bolt'}, nezha:{n:'三太子',s:'火',c:'#ff7a4a',ic:'firewheel'}, tudi:{n:'土地公',s:'耐打',c:'#a9cf6a',ic:'sprout'}
};
DG.TYPE={b:{n:'子彈',c:'#8a5a1c'},s:{n:'法術',c:'#7a3a9a'},p:{n:'身體',c:'#2f7a5a'}};
/* t：b 子彈（改變你射出去的子彈）、s 法術（自己會放）、p 身體。d 一句話；f(等級) 現在的數字；v 每一級的數字 */
const B=DG.BOONS={}; const boon=(g,id,t,n,ic,d,v,f,o)=>{ B[id]=Object.assign({id,g,t,n,ic,d,v,f,mx:v.length},o); };
const st=f=>({stat:f});
/* 媽祖 */
boon('mazu','wave','s','海浪','wave','推出一圈海浪，把怪物推開',[1.4,2,2.7,3.5,4.6],v=>`傷害 ${dm(v)}`,{cd:4,cast(g,v){ const H=g.H; g.aoe(H.x,H.z,4.6,v,{slow:[.4,1.5],knock:9,fx:'bigwave'}); return 1; }});
boon('mazu','bub','p','護身水泡','shield','擋下一次攻擊，過一陣子再長出來',[18,14,11,9,7],v=>`每 ${v} 秒一顆`,{tick(c,v,dt){ const H=c.g.H; if(H.bub) return; c.b.t=(c.b.t==null?v:c.b.t)-dt; if(c.b.t<=0){ c.b.t=v; H.bub=1; c.g.fxAt('bub',H.x,H.z,1); } }});
boon('mazu','hp','p','平安','heart','生命上限變多',[20,40,60,85,115],v=>`生命 +${v}`,st(v=>({hp:v})));
boon('mazu','calm','p','靠岸','palm','每打完一間房就回血',[5,8,12,16,21],v=>`回 ${v}`,{clear(c,v){ c.g.heal(v); }});
boon('mazu','ice','b','冰涼水','snow','子彈讓怪物走很慢',[.25,.33,.41,.49,.57],v=>`慢 ${pct(v)}`,st(v=>({slowB:v})));
/* 關聖帝君 */
boon('guan','dmg','b','大力','blade','子彈傷害變高',[.2,.4,.62,.87,1.15],v=>`傷害 +${pct(v)}`,st(v=>({bul:v})));
boon('guan','crescent','s','青龍刀氣','crescent','射出一道刀氣，穿過所有怪物',[1.5,2.1,2.8,3.6,4.7],v=>`傷害 ${dm(v)}`,{cd:2.6,cast(g,v,b){ const m=g.near(g.H.x,g.H.z,11); if(!m) return 0; const a=Math.atan2(m.x-g.H.x,m.z-g.H.z), n=g.has('duo_dragon')?3:1; for(let i=0;i<n;i++) g.spell({kind:'wave',a:a+(i-(n-1)/2)*.5,sp:13,r:1.05,l:.95,pierce:99,mul:v,knock:4}); g.snd('heavy'); return 1; }});
boon('guan','boss','p','斬將','crown','打菁英和王更痛',[.2,.35,.5,.7,.95],v=>`傷害 +${pct(v)}`,st(v=>({elite:v})));
boon('guan','gate','p','過五關','sword','每打完一間房，傷害再多一點',[.015,.022,.03,.038,.05],(v,b)=>`每間 +${+(v*100).toFixed(1)}%`,{clear(c,v){ c.b.st=(c.b.st||0)+1; c.g.restat(); },stat:(v,b)=>({atk:v*(b.st||0)}),note:b=>b.st?`已經 ${b.st} 間`:''});
boon('guan','stand','p','一夫當關','fist','站著不動的時候，傷害變高',[.25,.4,.57,.77,1],v=>`傷害 +${pct(v)}`,st(v=>({stand:v})));
/* 虎爺 */
boon('tiger','shot','b','多一發','multi','每次多射幾顆子彈',[1,2,3],v=>`多 ${v} 顆`,{stat:v=>({shots:v}),w:.55});
boon('tiger','pierce','b','穿透','needle','子彈穿過怪物繼續飛',[1,2,4],v=>`多穿 ${v} 隻`,st(v=>({pierce:v})));
boon('tiger','cub','s','小虎','cat','小老虎跟著你，一直撲怪物',[1.1,1.6,2.2,2.9,3.8],v=>`傷害 ${dm(v)}`,{tick(c,v,dt){ c.g.cub(v,dt); }});
boon('tiger','bounce','b','彈牆','bounce','子彈碰到牆會彈回來',[1,2,3],v=>`彈 ${v} 次`,st(v=>({bounce:v})));
boon('tiger','step','p','貓步','boot','走路變快',[.07,.12,.17,.22,.28],v=>`快 ${pct(v)}`,st(v=>({speed:v})));
/* 月老 */
boon('yue','home','b','有緣千里','thread','子彈會轉彎追怪物',[2.4,4.5,8],v=>v<3?'會轉彎':v<6?'追得緊':'幾乎不會射歪',st(v=>({homeB:v})));
boon('yue','heart','s','愛心箭','heart','射出愛心箭，一定追得到怪物',[2,3,4,5,7],v=>`${v} 支，各 ${dm(.85)} 傷害`,{cd:3,cast(g,v){ if(!g.near(g.H.x,g.H.z,13)) return 0; if(g.has('duo_love')) v*=2; for(let i=0;i<v;i++) g.spell({kind:'heart',a:i/v*6.283+g.rnd(),sp:9,r:.34,l:3.2,home:9,mul:.85}); g.snd('orb'); return 1; }});
boon('yue','link','b','紅線','thread','打中的怪物綁在一起，一隻痛大家痛',[.2,.28,.36,.45,.55],v=>`分到 ${pct(v)}`,st(v=>({linkB:v})));
boon('yue','twice','b','成雙','multi','有機會一次射兩輪',[.12,.19,.26,.34,.42],v=>`機率 ${pct(v)}`,st(v=>({twice:v})));
boon('yue','candy','p','喜糖','date','打倒怪物有機會回 3 點血',[.05,.08,.11,.14,.18],v=>`機率 ${pct(v)}`,{kill(c,v){ if(c.g.rnd()<v) c.g.heal(3); }});
/* 文昌帝君 */
boon('wen','crit','b','下筆有神','eye','子彈有機會打出兩倍傷害',[.08,.15,.22,.3,.4],v=>`機率 ${pct(v)}`,st(v=>({crit:v})));
boon('wen','cdmg','b','畫重點','brush','兩倍傷害變成更多倍',[.35,.7,1.1,1.5,2],v=>`變成 ${+(2+v).toFixed(2)} 倍`,st(v=>({cdmg:v})));
boon('wen','ink','s','墨圈','inkdrop','在怪物腳下畫圈，然後炸開',[[1,1.8],[2,1.8],[2,2.4],[3,2.6],[4,2.9]],v=>`${v[0]} 圈，各 ${dm(v[1])} 傷害`,{cd:3.2,cast(g,v){ const l=g.randMobs(v[0]); if(!l.length) return 0; for(const m of l) g.inkAt(m,v[1]); return 1; }});
boon('wen','fast','b','振筆疾書','skipping','射得更快',[.12,.21,.3,.4,.52],v=>`快 ${pct(v)}`,st(v=>({aspd:v})));
boon('wen','cast','p','背書','book','法術放得更勤',[.1,.18,.26,.35,.45],v=>`快 ${pct(v)}`,st(v=>({spCd:v})));
/* 財神 */
boon('cai','rain','s','元寶雨','ingot','從天上掉下元寶砸怪物',[[3,1.2],[4,1.3],[5,1.5],[7,1.6],[9,1.8]],v=>`${v[0]} 顆，各 ${dm(v[1])} 傷害`,{cd:5,cast(g,v){ if(!g.anyMob()) return 0; const big=g.has('duo_gold'); for(let i=0;i<v[0];i++) g.later(.1+i*.12,()=>{ const m=g.anyMob(); if(m) g.fall(m.x,m.z,big?3:1.9,v[1]*(big?1.4:1),'ingot'); }); return 1; }});
boon('cai','coin','p','招財','coin','撿到的沙幣變多',[.3,.5,.75,1.05,1.4],v=>`多 ${pct(v)}`,st(v=>({coin:v})));
boon('cai','rich','p','有錢好辦事','bag','身上每 50 沙幣，傷害多一點',[.04,.055,.07,.085,.1],v=>`每 50 枚 +${+(v*100).toFixed(1)}%`,{stat:(v,b,p)=>({atk:Math.min(1,v*Math.floor((p?p.coin:0)/50))}),note:(b,p)=>`現在 +${Math.round(Math.min(1,DG.boonV(b)*Math.floor(p.coin/50))*100)}%`});
boon('cai','deal','p','殺價','bell','商店變便宜',[.15,.23,.31,.39,.47],v=>`便宜 ${pct(v)}`,st(v=>({shop:v})));
boon('cai','mag','p','聚寶盆','magnet','遠處的東西自己飛過來，每樣回一點血',[1,2,3],v=>`遠 ${v*2} 步，回 ${v} 點`,{stat:v=>({magnet:v*2}),pick(c,v){ if(c.g.cap('mag',10)) c.g.heal(v); }});
/* 雷公 */
boon('lei','thunder','s','落雷','bolt','打雷劈怪物',[[1,1.6],[2,1.6],[3,1.7],[4,1.9],[6,2]],v=>`${v[0]} 道，各 ${dm(v[1])} 傷害`,{cd:2.6,cast(g,v){ const l=g.randMobs(v[0]); if(!l.length) return 0; l.forEach((m,i)=>g.later(i*.09,()=>g.thunder(m,v[1]))); return 1; }});
boon('lei','chain','b','連鎖閃電','chain','子彈打中會放電，跳到旁邊',[1,2,3,4,6],v=>`跳 ${v} 隻`,st(v=>({chainN:v,chainM:.35})));
boon('lei','ball','s','雷球','ball','放出慢慢飄的雷球，一路電怪物',[.45,.62,.82,1.05,1.4],v=>`每下 ${dm(v)} 傷害`,{cd:6,cast(g,v){ const m=g.near(g.H.x,g.H.z,13); if(!m) return 0; g.spell({kind:'tball',a:Math.atan2(m.x-g.H.x,m.z-g.H.z),sp:2.7,r:.7,l:5,pierce:999,mul:0,zap:v,ghost:1}); g.snd('charge'); return 1; }});
boon('lei','spark','p','電光','dash','翻滾停下來的地方會放電',[1.5,2.1,2.9,3.8,5],v=>`傷害 ${dm(v)}`,{dashEnd(c,v){ c.g.aoe(c.x,c.z,2.9,v,{stun:.6,fx:'spark'}); }});
boon('lei','numb','b','電麻','stun','子彈有機會讓怪物停一下',[.05,.08,.11,.15,.2],v=>`機率 ${pct(v)}`,st(v=>({stunB:v})));
/* 三太子 */
boon('nezha','orbit','s','風火輪','firewheel','火輪繞著你轉，碰到就燒',[[1,.9],[2,.9],[3,1],[3,1.35],[4,1.6]],v=>`${v[0]} 顆，各 ${dm(v[1])} 傷害`,{orbit:1});
boon('nezha','fire','b','火焰彈','flame','子彈讓怪物著火三秒',[.45,.7,.95,1.25,1.6],v=>`每秒是子彈傷害的 ${pct(v)}`,st(v=>({burnB:v})));
boon('nezha','boom','b','爆炸彈','boom','子彈打中會爆炸，旁邊也會痛',[.3,.42,.55,.7,.9],v=>`爆炸是子彈傷害的 ${pct(v)}`,st(v=>({boomB:v})));
boon('nezha','lance','s','火尖槍','spear','往前後左右射出火槍',[1.2,1.7,2.3,3,3.9],v=>`四支，各 ${dm(v)} 傷害`,{cd:3,cast(g,v){ if(!g.near(g.H.x,g.H.z,11)) return 0; const a=g.H.ang; for(let i=0;i<4;i++) g.spell({kind:'lance',a:a+i*Math.PI/2,sp:15,r:.42,l:.75,pierce:99,mul:v,burn:.4}); g.snd('wave'); return 1; }});
boon('nezha','hoop','s','乾坤圈','ring','丟出一個圈，在怪物之間彈來彈去',[4,5,7,9,12],v=>`彈 ${v} 次，各 ${dm(1.05)} 傷害`,{cd:4,cast(g,v){ const m=g.near(g.H.x,g.H.z,11); if(!m) return 0; g.spell({kind:'hoop',a:Math.atan2(m.x-g.H.x,m.z-g.H.z),sp:14,r:.45,l:6,pierce:999,mul:1.05,hop:v,home:14,ghost:1}); g.snd('swing'); return 1; }});
/* 土地公 */
boon('tudi','rock','s','滾石','boulder','滾出一顆大石頭，撞飛怪物',[2.2,3,4,5.2,6.8],v=>`傷害 ${dm(v)}`,{cd:5,cast(g,v){ const m=g.near(g.H.x,g.H.z,13); if(!m) return 0; g.roller(m,v); return 1; }});
boon('tudi','def','p','厚外套','shell','受到的傷害變少',[.07,.13,.19,.25,.32],v=>`少 ${pct(v)}`,st(v=>({def:v})));
boon('tudi','size','b','大顆','ball','子彈變大顆，也更痛一點',[.25,.45,.65,.85,1.1],v=>`大 ${pct(v)}，傷害 +${pct(v*.3)}`,st(v=>({size:v,bul:v*.3})));
boon('tudi','quake','s','敲地板','staff','敲一下地板，旁邊的怪物全部停住',[.9,1.2,1.5,1.8,2.2],v=>`停 ${v} 秒`,{cd:7,cast(g,v){ const H=g.H; if(!g.near(H.x,H.z,4.5)) return 0; g.aoe(H.x,H.z,5,.6,{stun:v,fx:'rock'}); return 1; }});
boon('tudi','wall','p','土牆','shield','每進一間房，先有護盾',[12,20,28,38,50],v=>`護盾 ${v}`,{room(c,v){ c.g.shield(v); }});

/* 合體：兩樣都有的時候才會出現，只有一級 */
const duo=(id,a,b,n,d,o)=>{ B['duo_'+id]=Object.assign({id:'duo_'+id,g:B[a].g,g2:B[b].g,need:[a,b],t:'d',duo:1,n,ic:B[a].ic,v:[1],mx:1,d,f:()=>''},o); };
duo('storm','ice','thunder','海上雷雨','變慢的怪物被雷劈，傷害加倍');
duo('dragon','crescent','cub','龍虎','青龍刀氣一次射出三道');
duo('dowry','link','coin','聘金','綁著紅線的怪物倒下，會炸出金幣打旁邊',{kill(c){ if(c.m.link>0) c.g.aoe(c.m.x,c.m.z,2.6,1.8,{fx:'gold'}); }});
duo('scholar','crit','dmg','文武雙全','兩倍傷害再多一倍',{stat:()=>({cdmg:1})});
duo('sun','orbit','size','大日輪','風火輪變大一倍',{stat:()=>({orbR:1})});
duo('fireink','ink','fire','火墨','墨圈炸開後，地上留下一片火');
duo('love','heart','shot','百年好合','愛心箭數量加倍');
duo('taichi','hoop','chain','乾坤一擲','乾坤圈每彈一次就放一次電');
duo('gold','rain','rock','金山','掉下來的元寶變成大金石');
duo('pop','bub','wall','鯉魚躍','水泡破掉的時候，炸開旁邊的怪物');

/* ---------- 聖物：撿到就有效，一句話講完 ---------- */
/* r：1 普通、2 稀有、3 傳說、4 王的聖物（很強，但是有代價） */
const R=DG.RELICS={}; const relic=(id,n,r,ic,d,o)=>{ R[id]=Object.assign({id,n,r,ic,d},o); };
/* 普通 */
relic('flask','駱駝水壺',1,'flask','生命上限 +20',{stat:()=>({hp:20}),get(c){ c.g.heal(20,1); }});
relic('mirror','缺角銅鏡',1,'mirror','每間房第一次受傷，只痛一半',{room(c){ c.b.on=1; },guard:(c,d)=>{ if(c.b.on){ c.b.on=0; return d*.5; } return d; }});
relic('pin','聖甲蟲別針',1,'beetle','每進一間房，先有 10 點護盾',{room(c){ c.g.shield(10); }});
relic('eye','獵隼之眼',1,'eye','子彈多 8% 機率打出兩倍傷害',{stat:()=>({crit:.08})});
relic('tooth','鱷魚牙',1,'tooth','兩倍傷害變成 2.4 倍',{stat:()=>({cdmg:.4})});
relic('bell','商隊鈴鐺',1,'bell','商店便宜兩成',{stat:()=>({shop:.2})});
relic('magnet','磁石',1,'magnet','遠處的東西會自己飛過來',{stat:()=>({magnet:4})});
relic('boots','蛇皮靴',1,'boot','走路快一成',{stat:()=>({speed:.1})});
relic('lamp','守門人的燈',1,'lamp','機關的傷害少六成',{stat:()=>({trap:.6})});
relic('collar','沙貓項圈',1,'collar','每進一間房，撿到 8 沙幣',{room(c){ c.g.coin(8); }});
relic('lily','睡蓮',1,'lotus','綠洲多回一半的血',{stat:()=>({oasis:.5})});
relic('date','風乾椰棗',1,'date','每打倒 15 隻怪物，回 4 點血',{kill(c){ c.b.n=(c.b.n||0)+1; if(c.b.n%15===0) c.g.heal(4); },note:b=>`${(b.n||0)%15} / 15`});
relic('quill','羽毛筆',1,'feather','射得快一成二',{stat:()=>({aspd:.12})});
relic('marble','彈珠',1,'bounce','子彈多彈牆 1 次',{stat:()=>({bounce:1})});
relic('needle','繡花針',1,'needle','子彈多穿過 1 隻怪物',{stat:()=>({pierce:1})});
relic('scarf','紅圍巾',1,'scarf','翻滾完兩秒內，傷害 +30%',{dashEnd(c){ c.g.buff('scarf',2,{stat:{atk:.3}}); }});
relic('chili','朝天椒',1,'flame','子彈會讓怪物著火一下',{stat:()=>({burnB:.3})});
relic('ice','冰塊',1,'snow','子彈讓怪物走慢一點',{stat:()=>({slowB:.18})});
relic('slipper','藍白拖',1,'slipper','每 4 秒丟出一隻拖鞋，打最近的怪物',{cd:4,cast(g){ const m=g.near(g.H.x,g.H.z,12); if(!m) return 0; g.spell({kind:'slip',a:Math.atan2(m.x-g.H.x,m.z-g.H.z),sp:15,r:.42,l:1,home:9,mul:2.4,knock:9}); g.snd('swing'); return 1; }});
relic('boba','黑糖粉圓',1,'ball','子彈大一成五，傷害 +5%',{stat:()=>({size:.15,bul:.05})});
relic('bento','鐵便當',1,'bento','生命上限 +10，每下一層回 30 點血',{stat:()=>({hp:10}),floor(c){ c.g.heal(30,1); }});
relic('fan','蒲扇',1,'fan','子彈把怪物推得更遠',{stat:()=>({knock:2.2})});
relic('umbrella','花紙傘',1,'umbrella','敵人的子彈少痛兩成五',{stat:()=>({shotDef:.25})});
relic('glasses','老花眼鏡',1,'lens','子彈射得更遠、飛得更快',{stat:()=>({range:.25,bsp:.2})});
relic('clock','小鬧鐘',1,'clock','法術放得快一成二',{stat:()=>({spCd:.12})});
relic('whistle','哨子',1,'whistle','每間房一開始，怪物先停一秒半',{spawnStun:1.5});
relic('sock','破襪子',1,'sock','快沒血的時候，走路快三成',{stat:()=>({lowSpeed:.3})});
relic('purse','小錢包',1,'bag','馬上得到 70 沙幣',{get(c){ c.g.coin(70); }});
relic('peanut','花生糖',1,'date','馬上再選一個加持',{get(c){ c.g.then('boon'); }});
relic('kitten','流浪貓',1,'cat','一隻貓跟著你，幫你咬怪物',{tick(c,v,dt){ c.g.cub(.7,dt); }});
relic('sand','一把沙子',1,'glass','受到的傷害少 6%',{stat:()=>({def:.06})});
relic('orecart','小礦車',1,'ore','馬上得到 5 顆礦石',{get(c){ c.g.mat('cu',5); }});
relic('yoyo','溜溜球',1,'ring','每第 6 發會飛出去再飛回來',{nth:[6,{back:1,pierce:99,mul:1.2}]});
relic('rice','平安米',1,'sprout','生命上限 +8，每打完一間房回 2 點血',{stat:()=>({hp:8}),clear(c){ c.g.heal(2); }});
/* 稀有 */
relic('oil','火油瓶',2,'jar','爆炸傷害多六成，罐子炸不到你',{stat:()=>({boom:.6,safe:1})});
relic('cape','隼羽披肩',2,'feather','可以連續翻滾兩次',{stat:()=>({dash:1})});
relic('sun','太陽石',2,'sun','著火的怪物，被打多痛兩成五',{stat:()=>({burnDmg:.25})});
relic('seed','綠洲種子',2,'sprout','每打完一間房，回 5 點血',{clear(c){ c.g.heal(5); }});
relic('whisker','黑貓的鬍鬚',2,'cat','一成機率閃過攻擊',{stat:()=>({dodge:.1})});
relic('glove','石王手套',2,'fist','怪物撞到牆會很痛',{stat:()=>({knock:1.6,wall:2})});
relic('cup','破口金杯',2,'cup','生命不到一半時，傷害 +28%',{stat:()=>({halfAtk:.28})});
relic('snakes','雙頭蛇環',2,'ring','每第 10 發，傷害變三倍',{nth:[10,{mul:3,size:1.6}]});
relic('map','老地圖',2,'map','尋寶房多一樣聖物',{stat:()=>({hunt:1})});
relic('apron','銅婆婆的圍裙',2,'anvil','鍛造少用 1 顆礦石，馬上得到 4 顆',{stat:()=>({forge:1}),get(c){ c.g.mat('cu',4); }});
relic('shell','小烏龜殼',2,'shell','受到的傷害少一成二',{stat:()=>({def:.12})});
relic('corona','日冕碎片',2,'corona','大招快三成五就好',{stat:()=>({ult:.35})});
relic('cactus','刺蝟仙人掌',2,'cactus','受傷的時候，往八個方向射刺',{hurt(c){ for(let i=0;i<8;i++) c.g.spell({kind:'thorn',a:i*.785,sp:12,r:.28,l:.8,pierce:3,mul:1.4}); }});
relic('belt','鬥士腰帶',2,'belt','怪物有五隻以上時，傷害 +22%',{stat:()=>({crowd:.22})});
relic('rear','後照鏡',2,'mirror','往後面也會射一顆',{stat:()=>({back:1})});
relic('side','雙面扇',2,'fan','往左右兩邊也各射一顆',{stat:()=>({side:1})});
relic('fork','三叉籤',2,'multi','子彈打中會裂成兩顆小的',{stat:()=>({splitN:2})});
relic('drum','廟會大鼓',2,'drum','每 8 秒咚一聲，全部怪物都會痛',{cd:8,cast(g){ if(!g.anyMob()) return 0; g.each(m=>g.strike(m,1.5,{src:'spell'})); g.fxAt('drum',g.H.x,g.H.z,9); return 1; }});
relic('cracker','鞭炮',2,'cracker','怪物倒下時，兩成五機率爆炸',{kill(c){ if(c.g.rnd()<.25&&!c.m.boss){ const x=c.m.x,z=c.m.z; c.g.later(.12,()=>c.g.aoe(x,z,2.4,1.8,{fx:'boom'})); } }});
relic('lantern','天燈',2,'lantern','每 5 秒飛出天燈，炸怪物最多的地方',{cd:5,cast(g){ const m=g.crowdMob(); if(!m) return 0; g.fall(m.x,m.z,2.6,2.6,'lantern'); return 1; }});
relic('rope','平安繩',2,'thread','每一層有一次，要倒下時留住 1 點血',{floor(c){ c.b.used=0; },note:b=>b.used?'這一層用過了':'',save1:1});
relic('tea','老人茶',2,'tea','站著不動會慢慢回血（一間房最多 10 點）',{tick(c,v,dt){ const H=c.g.H; if(H.still>1&&(c.b.t=(c.b.t||0)+dt)>=1){ c.b.t=0; if(c.g.cap('tea',10)) c.g.heal(1,1); } }});
relic('lens','放大鏡',2,'lens','離怪物越遠越痛，最多 +45%',{stat:()=>({far:.45})});
relic('hug','擁抱枕頭',2,'heart','離怪物很近時，傷害 +40%',{stat:()=>({close:.4})});
relic('kite','風箏',2,'kite','走路的時候，射得快兩成二',{stat:()=>({moveAspd:.22})});
relic('gourdlet','小葫蘆',2,'gourd','法術傷害 +30%',{stat:()=>({spell:.3})});
relic('chime','風鈴',2,'bell','法術放得快兩成',{stat:()=>({spCd:.2})});
relic('abacus','算盤',2,'abacus','每花 30 沙幣，傷害多 2%',{spend(c){ c.b.n=(c.b.n||0)+c.n; c.g.restat(); },stat:(v,b)=>({atk:.02*Math.floor(((b&&b.n)||0)/30)}),note:b=>`+${2*Math.floor((b.n||0)/30)}%`});
relic('scratch','刮刮樂',2,'coin','每打完一間房，隨機得到 0 到 40 沙幣',{clear(c){ const n=(c.g.rnd()*41)|0; if(n) c.g.coin(n); }});
relic('burner','小香爐',2,'incense','每次選完加持，回 8 點血',{boon(c){ c.g.heal(8,1); }});
relic('stamp','過關印章',2,'stamp','每打完一間房，生命上限 +3',{clear(c){ c.g.maxHp(3); }});
relic('medal','榮譽徽章',2,'medal','每打倒一隻菁英，傷害多 6%',{kill(c){ if(c.m.elite){ c.b.n=(c.b.n||0)+1; c.g.restat(); } },stat:(v,b)=>({atk:.06*((b&&b.n)||0)}),note:b=>`+${6*(b.n||0)}%`});
relic('jade','玉珮',2,'jade','有護盾的時候，傷害 +28%',{stat:()=>({shAtk:.28})});
relic('candle','平安燭',2,'wick','每進一間房，擋下第一顆子彈',{room(c){ c.b.on=1; },guardShot:1});
relic('skate','溜冰鞋',2,'boot','翻滾完三秒內，走路快三成',{dashEnd(c){ c.g.buff('skate',3,{stat:{speed:.3}}); }});
relic('trumpet','嗩吶',2,'whistle','每打倒 10 隻怪物，全部怪物停一秒',{kill(c){ c.b.n=(c.b.n||0)+1; if(c.b.n%10===0){ c.g.each(m=>c.g.stun(m,1)); c.g.fxAt('drum',c.g.H.x,c.g.H.z,7); } },note:b=>`${(b.n||0)%10} / 10`});
relic('kettle','鐵水壺',2,'flask','掉在地上的愛心，回血多一倍',{stat:()=>({heart:1})});
relic('net','漁網',2,'net','每 6 秒撒一張網，罩住怪物讓牠走很慢',{cd:6,cast(g){ const m=g.crowdMob(); if(!m) return 0; g.aoe(m.x,m.z,3.2,.8,{slow:[.65,3],fx:'splash'}); return 1; }});
relic('dice3','三顆骰子',2,'dice','馬上多 3 次重抽',{get(c){ c.g.P.reroll+=3; }});
/* 傳說 */
relic('conch','迴音貝殼',3,'conch','法術有三成五機率放兩次',{stat:()=>({echo:.35})});
relic('shard','金面碎片',3,'mask','打菁英和王，傷害 +35%',{stat:()=>({elite:.35})});
relic('wick','不滅燈芯',3,'wick','倒下時站起來一次，回四成血',{revive:.4});
relic('twinlotus','並蒂蓮',3,'lotus','每次多射 1 顆子彈',{stat:()=>({shots:1})});
relic('comet','流星鎚',3,'comet','每第 8 發變成大火球，會爆炸',{nth:[8,{mul:1.8,size:2,boom:2.4,kind:'fire'}]});
relic('phoenix','鳳凰羽',3,'feather','血很滿的時候（八成以上），傷害 +40%',{stat:()=>({fullAtk:.4})});
relic('jadeseal','玉璽',3,'seal','所有傷害 +25%',{stat:()=>({atk:.25})});
relic('goldwheel','黃金飛輪',3,'firewheel','兩顆飛輪繞著你轉',{stat:()=>({orbN:2})});
relic('pearl','夜明珠',3,'ball','子彈會自己追怪物',{stat:()=>({homeB:5})});
relic('dragonball','龍珠',3,'ball','打出兩倍傷害時，同時打一道雷',{hit(c){ if(c.crit&&c.g.icd('dball',.35)) c.g.thunder(c.m,1.3); }});
relic('peach','仙桃',3,'peach','生命上限 +50，馬上補滿',{stat:()=>({hp:50}),get(c){ c.g.heal(999,1); }});
relic('cloud','筋斗雲',3,'cloud','可以連續翻滾兩次，翻滾時丟下炸彈',{stat:()=>({dash:1}),dash(c){ const x=c.x,z=c.z; c.g.later(.35,()=>c.g.aoe(x,z,2.5,2.4,{fx:'boom'})); }});
relic('pot','聚寶甕',3,'jar','每下一層，得到一樣聖物',{floor(c){ c.g.then('relic'); }});
relic('nine','九連環',3,'chain','選加持時，多一張卡',{stat:()=>({pick:1})});
relic('talisman','滿天符',3,'paper','每 3 秒往八個方向射出符紙',{cd:3,cast(g){ if(!g.near(g.H.x,g.H.z,11)) return 0; for(let i=0;i<8;i++) g.spell({kind:'talis',a:i*.785+g.W.t,sp:11,r:.34,l:1,mul:.9,home:3}); return 1; }});
/* 王的聖物 */
const big=(id,n,ic,d,o)=>relic(id,n,4,ic,d,o);
big('crown','日輪王冠','crown','傷害 +45%，但是綠洲不會回血',{stat:()=>({atk:.45,noOasis:1})});
big('sack','無底水囊','flask','可以連續翻滾三次，但是生命上限 −20',{stat:()=>({dash:2,hp:-20})});
big('roll','滾日核心','sun','每 3 秒滾出一顆太陽，但是走路慢 5%',{stat:()=>({speed:-.05}),cd:3,cast(g){ const m=g.near(g.H.x,g.H.z,13); if(!m) return 0; g.roller(m,3.4,1); return 1; }});
big('heart','金砂之心','ingot','沙幣加倍，但是商店貴三成',{stat:()=>({coin:1,shop:-.3})});
big('faces','雙面面具','mask','選加持時多一張卡，但是怪物的血多一成',{stat:()=>({pick:1,mobHp:.1})});
big('time','時之沙','glass','法術快五成，但是大招慢三成',{stat:()=>({spCd:.5,ult:-.3})});
big('oath','守門人的誓言','shell','受到的傷害少三成，但是走路慢一成',{stat:()=>({def:.3,speed:-.1})});
big('thorns','仙人掌王冠','cactus','每 2 秒往八個方向射刺，但是生命上限 −15',{stat:()=>({hp:-15}),cd:2,cast(g){ if(!g.near(g.H.x,g.H.z,9)) return 0; for(let i=0;i<8;i++) g.spell({kind:'thorn',a:i*.785+.39,sp:12,r:.28,l:.8,pierce:2,mul:1}); return 1; }});
big('bubble','河馬的大泡泡','ball','子彈大一倍、傷害 +30%，但是飛得慢',{stat:()=>({size:1,bul:.3,bsp:-.3})});
big('mane','石獅的鬃毛','multi','每次多射 2 顆，但是每顆傷害少兩成五',{stat:()=>({shots:2,bul:-.25})});
big('pepper','魔鬼椒','flame','射得快六成，但是受到的傷害多兩成',{stat:()=>({aspd:.6,def:-.2})});
big('gate2','金字塔尖','spear','子彈穿過所有怪物，但是不會打出兩倍傷害',{stat:()=>({pierce:99,crit:-9})});

/* ---------- 怪物 ---------- */
/* hp、dmg 是第一層的數字；cost 是在一波裡佔的份量；fl 出現在第幾層；c 一次來幾隻；d 圖鑑說明 */
DG.MOBS={
  scarab:{n:'聖甲蟲',fl:[1,2,3],hp:20,dmg:7,sp:3.3,r:.42,cost:1,pack:3,d:'一整群一起跑過來。'},
  mummy:{n:'繃帶小子',fl:[1,2],hp:58,dmg:11,sp:1.9,r:.5,cost:2,d:'走很慢，抱一下很痛。'},
  scorpion:{n:'沙蠍',fl:[1,2],hp:46,dmg:12,sp:2.7,r:.55,cost:2,d:'尾巴翹起來的時候，往旁邊閃。'},
  jar:{n:'陶罐怪',fl:[1,2,3],hp:28,dmg:18,sp:3.1,r:.45,cost:1.5,d:'跑到你旁邊就爆炸，炸到別的怪物也算。'},
  cobra:{n:'眼鏡蛇',fl:[1,2],hp:38,dmg:10,sp:1.6,r:.45,cost:2,d:'躲在後面吐毒。'},
  cactus:{n:'仙人掌寶寶',fl:[1,2],hp:50,dmg:8,sp:0,r:.5,cost:2,d:'不會走路，每隔一下就往四面射刺。'},
  mouse:{n:'沙鼠',fl:[1,2,3],hp:14,dmg:6,sp:4.3,r:.32,cost:.8,pack:4,d:'跑很快，愛繞圈圈。'},
  tumble:{n:'風滾草',fl:[1,2],hp:36,dmg:10,sp:4.2,r:.5,cost:1.6,d:'一直滾，撞到牆就換方向。'},
  worm:{n:'鑽沙蟲',fl:[1,2],hp:44,dmg:9,sp:2.4,r:.5,cost:2,d:'鑽進沙子裡，換個地方冒出來噴沙球。'},
  frog:{n:'沙蛙',fl:[1,2],hp:48,dmg:12,sp:3,r:.5,cost:2,d:'跳得很高，落下來會震一下。'},
  bee:{n:'沙蜂',fl:[1,2,3],hp:18,dmg:7,sp:3.4,r:.34,cost:1,pack:3,d:'飛在旁邊，瞄準了才射針。'},
  croc:{n:'鱷魚兵',fl:[2,3],hp:88,dmg:16,sp:2.4,r:.62,cost:3,d:'咬之前會先張開嘴巴。'},
  vase:{n:'水缸靈',fl:[2,3],hp:52,dmg:13,sp:1.7,r:.5,cost:2.5,d:'把水球丟高高，落下來一灘。'},
  lotus:{n:'蓮花巫',fl:[2,3],hp:46,dmg:8,sp:1.9,r:.45,cost:3,d:'會幫同伴補血，先打牠。'},
  falcon:{n:'聖隼',fl:[2,3],hp:40,dmg:14,sp:3.4,r:.45,cost:2.5,d:'看準了就衝下來。'},
  roller:{n:'滾球甲蟲',fl:[2,3],hp:72,dmg:17,sp:2,r:.6,cost:3,d:'推著大球直直滾，撞到牆會暈。'},
  crab:{n:'鉗子蟹',fl:[2,3],hp:60,dmg:10,sp:2.6,r:.55,cost:2.5,d:'只會橫著走，一邊走一邊吐泡泡。'},
  puffer:{n:'氣鼓魚',fl:[2,3],hp:50,dmg:10,sp:1.7,r:.5,cost:2.5,d:'越來越鼓，然後往四周射刺。'},
  hippo:{n:'小河馬',fl:[2,3],hp:130,dmg:16,sp:1.6,r:.75,cost:4,d:'嘴巴一張，吐出一顆超大泡泡。'},
  jelly:{n:'水母燈',fl:[2,3],hp:42,dmg:9,sp:1.3,r:.45,cost:2,d:'飄來飄去，放出一圈慢慢的光。'},
  turtle:{n:'石殼龜',fl:[2,3],hp:80,dmg:13,sp:1.5,r:.6,cost:3,d:'縮進殼裡打不痛，還會轉圈衝過來。'},
  snail:{n:'沙蝸牛',fl:[2],hp:66,dmg:9,sp:1.1,r:.55,cost:2,d:'走過的地方黏黏的，會讓你變慢。'},
  sunling:{n:'小太陽',fl:[2,3],hp:34,dmg:11,sp:2.5,r:.42,cost:2,d:'慢慢飄過來，倒下時會散成四顆火。'},
  jackal:{n:'胡狼衛兵',fl:[3],hp:98,dmg:18,sp:2.6,r:.58,cost:3.5,d:'拿著盾牌，從正面打不太痛。'},
  priest:{n:'日輪祭司',fl:[3],hp:64,dmg:16,sp:1.7,r:.48,cost:3.5,d:'光束出來之前，地上會先亮一條線。'},
  djinn:{n:'沙靈',fl:[3],hp:68,dmg:15,sp:3,r:.5,cost:3,d:'一下子在這裡，一下子在那裡。'},
  golem:{n:'石像守衛',fl:[3],hp:180,dmg:22,sp:1.4,r:.85,cost:5,d:'很慢、很重，拳頭落下來一大圈。'},
  cat:{n:'黑貓使者',fl:[3],hp:62,dmg:11,sp:3.6,r:.45,cost:3,d:'跳到旁邊，甩出五道爪光。'},
  lamp:{n:'神燈精',fl:[3],hp:74,dmg:10,sp:1.5,r:.5,cost:4,d:'一直冒煙，煙裡會跑出小怪物。'},
  eye:{n:'日輪之眼',fl:[3],hp:90,dmg:10,sp:0,r:.6,cost:4,d:'站在原地轉，光彈跟著轉。'},
  carpet:{n:'飛毯',fl:[3],hp:44,dmg:10,sp:5,r:.55,cost:2.5,d:'從這頭飛到那頭，一路丟東西下來。'},
  mirror:{n:'鏡子兵',fl:[3],hp:70,dmg:12,sp:2.1,r:.5,cost:3,d:'三顆光彈連著射。牠舉起鏡子的時候打不太痛，射的時候才痛。'},
  scribe:{n:'書記官',fl:[3],hp:58,dmg:11,sp:1.6,r:.48,cost:3,d:'寫好的字會追著你跑，跑快一點就沒事。'},
  drum:{n:'戰鼓兵',fl:[3],hp:84,dmg:12,sp:1.6,r:.55,cost:3.5,d:'鼓聲一響，旁邊的怪物跑更快。'},
  lion:{n:'小石獅',fl:[3],hp:110,dmg:18,sp:2.8,r:.62,cost:4,d:'跳起來撲你，落地時石頭亂飛。'},
  dummy:{n:'稻草人',aux:1,fl:[],hp:1e7,dmg:0,sp:0,r:.45,cost:9,d:''},
  queen:{n:'大蠍后',boss:1,fl:[1],hp:1500,dmg:16,sp:2.4,r:1.35,d:'流沙長廊的主人。脾氣很大，聽說是因為沒睡飽。'},
  kingcac:{n:'仙人掌大王',boss:1,fl:[1],hp:1650,dmg:14,sp:1.2,r:1.4,d:'一百年開一次花，今天剛好是第九十九年。'},
  sunbug:{n:'滾日聖甲',boss:1,fl:[2],hp:2900,dmg:20,sp:2,r:1.4,d:'推著太陽走了三千年，沒請過假。'},
  hippok:{n:'河馬國王',boss:1,fl:[2],hp:3100,dmg:19,sp:1.7,r:1.6,d:'池子裡的水有一半是他喝掉的。'},
  mask:{n:'金面王',boss:1,fl:[3],hp:5200,dmg:23,sp:2.2,r:1.5,d:'把日光鎖在金字塔底下的王。他只是怕黑。'},
  sphinx:{n:'守日石獅',boss:1,fl:[3],hp:5400,dmg:23,sp:2,r:1.6,d:'三千年沒動過。一動起來，整座金字塔都在抖。'}
};
/* 公仔：一般的打倒幾隻、王打贏幾次 */ DG.DOLL=[40,2];
DG.BAL={hp:1.4,boss:1.9,dmg:.8,bdmg:.72,bud:2.7};
DG.BOSS=[['queen','kingcac'],['sunbug','hippok'],['mask','sphinx']];
DG.FLOOR=[{n:'流沙長廊',sub:'第一層',hp:1,dmg:1},{n:'聖池地宮',sub:'第二層',hp:1.9,dmg:1.22},{n:'金面王室',sub:'第三層',hp:3.3,dmg:1.45}];
DG.ELITE={
  giant:{n:'巨大',d:'又大又耐打',hp:1.5,size:1.35},swift:{n:'迅捷',d:'跑得快、打得快',sp:1.45,rate:1.4},guard:{n:'護盾',d:'有一層護盾，過一陣子再長出來'},split:{n:'分裂',d:'倒下會跑出三隻聖甲蟲'},
  burn:{n:'烈火',d:'走過的地方會起火'},boom:{n:'爆裂',d:'倒下會爆炸'},ring:{n:'彈幕',d:'每隔幾秒射出一圈子彈'},regen:{n:'再生',d:'會慢慢回血，要快點打'}
};

/* ---------- 永久變強（小砂，用古金） ---------- */
DG.TALENT=[
  {k:'hp',n:'多吃一碗',ic:'heart',d:l=>`生命上限 +${10*l}`,max:5,cost:[20,35,55,80,110],stat:l=>({hp:10*l})},
  {k:'atk',n:'專心念咒',ic:'swords',d:l=>`所有傷害 +${5*l}%`,max:5,cost:[25,45,70,100,140],stat:l=>({atk:.05*l})},
  {k:'heal',n:'隨身水壺',ic:'flask',d:l=>`每打完一間房，回 ${l} 點血`,max:3,cost:[30,60,100]},
  {k:'coin',n:'零用錢',ic:'coin',d:l=>`一開始就有 ${25*l} 沙幣`,max:3,cost:[15,30,50]},
  {k:'reroll',n:'再想一下',ic:'dice',d:l=>`每趟可以重抽 ${l} 次`,max:3,cost:[25,50,90]},
  {k:'start',n:'行前準備',ic:'relic',d:()=>'一開始先選一樣聖物',max:1,cost:[90]},
  {k:'dash',n:'多滾一圈',ic:'dash',d:()=>'可以連續翻滾兩次',max:1,cost:[130],stat:l=>({dash:l})},
  {k:'revive',n:'爬起來',ic:'wick',d:()=>'倒下時站起來一次，回三成血',max:1,cost:[160]}
];
/* 難度：越難，古金和寶箱越多 */
DG.HEAT=['普通','怪物比較耐打','菁英變多','怪物打人更痛','王更耐打、出招更快','每間多來一波怪物'];

/* ---------- 房間 ---------- */
DG.ROOM={
  fight:{n:'打怪',ic:'swords',c:'#e8a45a',d:'打完拿獎勵'},elite:{n:'菁英',ic:'crown',c:'#ff7a5a',d:'比較難打，一定有聖物'},treasure:{n:'尋寶',ic:'chest',c:'#ffd45a',d:'解開機關就有聖物'},
  shop:{n:'商店',ic:'camel',c:'#8fd07a',d:'用沙幣買東西'},forge:{n:'鍛造爐',ic:'anvil',c:'#ff9a4a',d:'用礦石升級法器'},rest:{n:'綠洲',ic:'palm',c:'#6fd6c0',d:'休息回血'},
  event:{n:'奇遇',ic:'ask',c:'#b9a4ff',d:'不知道會遇到什麼'},boss:{n:'王',ic:'mask',c:'#ffcf4a',d:'打贏一定有寶箱'},gate:{n:'入口',ic:'sun',c:'#ffd45a',d:''}
};
DG.REWARD={coin:{n:'沙幣',ic:'coin',c:'#ffd45a'},mat:{n:'礦石',ic:'ore',c:'#d98a4a'},hp:{n:'生命上限 +12',ic:'heart',c:'#ff7a7a'},relic:{n:'聖物',ic:'relic',c:'#9fe0c8'},boon2:{n:'多選一個加持',ic:'incense',c:'#ffb27a'}};

/* ---------- 奇遇 ---------- */
/* do(g) 回傳一句話；ok(g) 選得到的條件 */
DG.EVENTS=[
  {k:'mummy',n:'打瞌睡的繃帶小子',t:'一個繃帶小子坐在牆邊打瞌睡，繃帶拖了一地。旁邊放著一個小盒子。',o:[
    {n:'輕輕把盒子拿走',d:'六成拿到聖物，四成把他吵醒',do:g=>{ if(g.rnd()<.6) return g.giveRelic('他翻了個身，繼續睡。你拿到了'); g.hurtRaw(12); return '他醒了，抱了你一下。好痛（生命 −12）。盒子裡其實是他的早餐。'; }},
    {n:'幫他把繃帶綁好',d:'花 15 沙幣買新繃帶，生命上限 +10',ok:g=>g.P.coin>=15,do:g=>{ g.coin(-15); g.maxHp(10); return '他迷迷糊糊地說了聲謝謝，把護身符掛在你身上（生命上限 +10）。'; }},
    {n:'坐下來一起睡',d:'回兩成五的生命',do:g=>{ g.heal(g.P.maxHp*.25); return '你們靠著牆睡了一下。醒來的時候，他的毯子蓋在你身上。'; }}]},
  {k:'sphinx',n:'守日獅的謎語',t:'石獅子睜開一隻眼睛：「答對，就給你。答錯，我就繼續睡。」',riddle:1,o:[]},
  {k:'well',n:'許願井',t:'一口乾掉的井。井邊寫著：「一次一枚，心誠則靈。大聲一點也可以。」',o:[
    {n:'丟 30 沙幣',d:'得到一個加持',ok:g=>g.P.coin>=30,do:g=>{ g.coin(-30); g.then('boon'); return '井底傳來一聲「咚」。過了很久，又傳來一聲「好喔」。'; }},
    {n:'丟 1 沙幣，然後很大聲',d:'三成機率有回應',ok:g=>g.P.coin>=1,do:g=>{ g.coin(-1); if(g.rnd()<.3){ g.coin(45); return '「好了好了聽到了！」井裡丟出一袋沙幣（+45）。'; } return '回音回來了。井說：「你也是。」'; }},
    {n:'探頭看看',d:'也許會看到什麼',do:g=>{ g.mat('cu',2); return '井底躺著別人掉的礦石，你用繩子勾了上來（礦石 +2）。'; }}]},
  {k:'cat',n:'沙貓',t:'一隻耳朵很大的貓擋在路中間，看著你，尾巴慢慢地晃。',o:[
    {n:'摸摸牠',d:'一半機率被蹭，一半機率被抓',do:g=>{ if(g.rnd()<.5){ g.heal(18); return '牠蹭了你一下，呼嚕呼嚕的。你覺得好多了（生命 +18）。'; } g.hurtRaw(6); return '牠抓了你一下，然後若無其事地舔爪子（生命 −6）。這就是貓。'; }},
    {n:'給牠 20 沙幣買魚',d:'牠好像知道什麼',ok:g=>g.P.coin>=20,do:g=>{ g.coin(-20); g.mat('cu',4); return '牠叼來四顆礦石，放在你腳邊，走了（礦石 +4）。'; }},
    {n:'讓牠先過',d:'不打擾',do:g=>{ g.P.reroll++; return '牠回頭看了你一眼。你忽然覺得運氣變好了（重抽次數 +1）。'; }}]},
  {k:'forge',n:'還有餘溫的爐子',t:'角落有一座小爐子，火還沒全熄。旁邊的木牌寫著：「用完請關火。——銅婆婆」',o:[
    {n:'自己動手打一下',d:'法器 +1，受到 10 點傷害',ok:g=>g.P.wlv<5,do:g=>{ g.hurtRaw(10); g.weaponUp(); return '你燙到手，但是法器真的變好了（法器 +1、生命 −10）。'; }},
    {n:'撿旁邊的碎料',d:'礦石 +3',do:g=>{ g.mat('cu',3); return '你順手把火關了（礦石 +3）。'; }}]},
  {k:'wall',n:'剝落的壁畫',t:'牆上畫著一個人跟太陽下棋。棋盤下面有一行小字：「輸的人去推球。」',o:[
    {n:'仔細看完整面牆',d:'得到一個加持',do:g=>{ g.then('boon'); return '你看懂了一點點。比昨天多一點點，也很好。'; }},
    {n:'敲敲看，後面好像是空的',d:'有寶物，也有機關',do:g=>{ g.hurtRaw(10); g.coin(55); return '牆倒了，砸到你的腳，也倒出一堆沙幣（沙幣 +55、生命 −10）。'; }}]},
  {k:'camel',n:'走失的小駱駝',t:'一隻小駱駝卡在柱子中間，看到你，叫了一聲，口水噴在你臉上。',o:[
    {n:'把牠推出來',d:'阿薩爺爺會記得',do:g=>{ g.P.flags.camel=1; return '牠一路小跑回去找阿薩爺爺。下次遇到商隊，東西一定比較便宜。'; }},
    {n:'借牠背上的水喝',d:'回 20 點生命',do:g=>{ g.heal(20); return '水溫溫的，有一點駱駝的味道。你選擇不去想（生命 +20）。'; }}]},
  {k:'trade',n:'守墓人',t:'穿黑袍的守墓人伸出手，攤開掌心：「你一樣，我一樣。」',o:[
    {n:'拿一樣聖物跟他換',d:g=>`用「${g.tradeName()}」換更稀有的`,ok:g=>g.P.relics.some(r=>DG.RELICS[r.id].r<3),do:g=>g.tradeRelic()},
    {n:'用 15 點生命上限換',d:'得到一樣聖物',ok:g=>g.P.maxHp>50,do:g=>{ g.maxHp(-15); return g.giveRelic('他點點頭。你拿到了'); }},
    {n:'搖搖頭',d:'什麼都不換',do:g=>{ g.coin(20); return '他也搖搖頭，在你手心放了幾枚沙幣，走回黑暗裡（沙幣 +20）。'; }}]},
  {k:'dice',n:'沙漏賭局',t:'兩個小沙靈蹲在地上玩沙漏：「猜哪一邊先漏完！輸了要學駱駝叫喔。」',o:[
    {n:'押 40 沙幣在左邊',d:'一半機率變兩倍半',ok:g=>g.P.coin>=40,do:g=>{ g.coin(-40); if(g.rnd()<.5){ g.coin(100); return '左邊先漏完！他們不甘心地數了 100 沙幣給你。'; } return '右邊先漏完。你學了駱駝叫，他們笑到滾來滾去。'; }},
    {n:'幫忙把沙漏洗乾淨',d:'射得快 6%',do:g=>{ g.P.extra.aspd=(g.P.extra.aspd||0)+.06; g.restat(); return '洗乾淨的沙漏漏得特別順，你也跟著順了（射得快 6%）。'; }}]},
  {k:'statue',n:'缺一隻手的石像',t:'石像舉著一隻手，另一隻掉在地上，手指還比著「一」。',o:[
    {n:'幫他接回去',d:'他會教你一招',do:g=>{ g.P.extra.atk=(g.P.extra.atk||0)+.08; g.restat(); return '石像握了握拳頭，很滿意，順便調整了你的姿勢（所有傷害 +8%）。'; }},
    {n:'撿走，當抓背的',d:'子彈大 12%',do:g=>{ g.P.extra.size=(g.P.extra.size||0)+.12; g.restat(); return '意外地順手（子彈大 12%）。背後好像有人在嘆氣。'; }}]},
  {k:'delivery',n:'千年外送',t:'一個便當盒放在門口，上面的紙條寫著：「三樓金面王室，麻煩幫我拿上去。放很久了，不好意思。」',o:[
    {n:'幫忙送',d:'帶著走，見到金面王時會有用',ok:g=>!g.P.flags.bento,do:g=>{ g.P.flags.bento=1; return '你把便當盒背在身上。有點重，還有一點香。'; }},
    {n:'自己吃掉',d:'回三成五的生命',do:g=>{ g.heal(g.P.maxHp*.35); return '放了三千年還是熱的。這是什麼保溫盒？'; }}]},
  {k:'lotus',n:'會說話的睡蓮',t:'水面上的睡蓮打開一半：「噓——我在練習安靜。你要不要也安靜一下？」',o:[
    {n:'跟著深呼吸',d:'生命上限 +8',do:g=>{ g.maxHp(8); return '吸——吐——。你忽然發現自己剛剛一直咬著牙（生命上限 +8）。'; }},
    {n:'問牠路',d:'得到 35 沙幣',do:g=>{ g.coin(35); return '「我又不會走路。」牠想了想，從花瓣底下推出一袋沙幣（沙幣 +35）。'; }}]},
  {k:'mirror',n:'照得到明天的鏡子',t:'鏡子裡的你，手上拿著不一樣的法器，看起來有點得意。',o:[
    {n:'伸手去拿',d:'法器 +1，生命 −12',ok:g=>g.P.wlv<5,do:g=>{ g.hurtRaw(12); g.weaponUp(); return '鏡子裡的你笑了一下，手上的法器忽然變亮了（法器 +1、生命 −12）。'; }},
    {n:'跟他揮揮手',d:'回 15 點生命',do:g=>{ g.heal(15); return '他也跟你揮揮手，嘴型說的是：「等一下小心左邊。」（生命 +15）'; }}]},
  {k:'boulder',n:'推球的甲蟲',t:'一隻老甲蟲推著比牠大十倍的球，停下來喘氣：「上坡……永遠都是上坡……」',o:[
    {n:'幫牠推一段',d:'走路快 6%',do:g=>{ g.P.extra.speed=(g.P.extra.speed||0)+.06; g.restat(); return '推完這一段，你的腿好像更有力了（走路快 6%）。牠說：「明天同一時間？」'; }},
    {n:'問牠球裡面是什麼',d:'有點危險的好奇心',do:g=>{ if(g.rnd()<.65){ g.mat('cu',2); return '「我也不知道欸。」你們一起敲開，裡面是礦石（礦石 +2）。'; } g.hurtRaw(14); return '「別敲——」球滾了下來。你變得扁扁的（生命 −14）。'; }}]}
];
DG.RIDDLES=[
  {q:'早上最長，中午最短，晚上不見。是什麼？',a:['影子','頭髮','太陽'],c:0},
  {q:'越挖越大，越填越小。是什麼？',a:['沙丘','洞','便當'],c:1},
  {q:'有四隻腳，走不了路；有背，不會駝。是什麼？',a:['椅子','駱駝','甲蟲'],c:0},
  {q:'兩個玻璃房間，中間一扇小門，沙子搬來又搬去。是什麼？',a:['金字塔','水井','沙漏'],c:2},
  {q:'你走，它也走；你停，它也停；點燈才出現。是什麼？',a:['影子','小砂','駱駝'],c:0},
  {q:'不會說話，卻把所有人的話都再說一次。是什麼？',a:['鏡子','回音','石像'],c:1},
  {q:'白天背著水，晚上也背著水，自己渴了還是背著水。是什麼？',a:['水缸','綠洲','駱駝'],c:2},
  {q:'一出生就會倒立，全家都在屋簷下睡覺。是什麼？',a:['蝙蝠','聖隼','眼鏡蛇'],c:0}
];
DG.pct=pct;
})();
