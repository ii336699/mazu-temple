/* 沙漠地下城：資料表（武器、加護、聖物、怪物卡、奇遇、房間）。數字都在這裡，改平衡只動這個檔。 */
(function(){
'use strict';
const DG=window.DG=window.DG||{};
const pct=v=>Math.round(v*100)+'%';

/* ---------- 武器 ---------- */
// combo: t 一刀多久、at 何時打到、kind arc/line/circle/shot、r 距離、a 角度(弧度)、w 寬、m 倍率、k 擊退
DG.WEAPONS={
  khopesh:{n:'沙彎刀',d:'三刀一組，第三刀轉一圈。好上手，什麼都打得到。',atk:22,crit:.05,free:1,stat:{def:.12},
    combo:[{t:.34,at:.12,kind:'arc',r:2.5,a:2.1,m:1,k:2.5},{t:.32,at:.11,kind:'arc',r:2.5,a:2.1,m:1,k:2.5,flip:1},{t:.5,at:.2,kind:'circle',r:2.75,m:1.7,k:6,spin:1}],
    skill:{n:'旋沙斬',d:'衝出去一路砍過去，接著直接打第三刀',cd:4.2,m:2.8},
    forge:[[{k:'crescent',n:'月牙',d:'第三刀會飛出一道刀氣'},{k:'drink',n:'飲沙',d:'第三刀打中敵人回 1 點生命（一間房最多 12）'}],
           [{k:'whirl',n:'旋風',d:'第三刀轉兩圈（每圈八成傷害），範圍大三成'},{k:'sunburn',n:'烈日',d:'每一刀都會讓敵人燒起來'}]]},
  spear:{n:'日輪長槍',d:'刺得遠、刺得直，一次穿過好幾個。',atk:27.5,crit:.06,free:1,stat:{def:.08},
    combo:[{t:.36,at:.13,kind:'line',r:4.1,w:.95,m:1,k:3},{t:.36,at:.13,kind:'line',r:4.1,w:.95,m:1,k:3},{t:.55,at:.22,kind:'line',r:4.9,w:1.35,m:1.75,k:8}],
    skill:{n:'擲日',d:'把長槍丟出去再飛回來，來回都會打到',cd:4.6,m:1.7},
    forge:[[{k:'long',n:'穿雲',d:'刺得更遠，距離多三成五'},{k:'flurry',n:'連刺',d:'第三下變成連刺三下'}],
           [{k:'pierce',n:'破甲',d:'同一個敵人被刺越多下越痛（最多多四成）'},{k:'burst',n:'日輪',d:'槍尖的地方會爆開一圈'}]]},
  bow:{n:'隼羽弓',d:'站遠遠地射，第三箭一次三支。',atk:14.5,crit:.09,free:1,stat:{def:.06},
    combo:[{t:.38,at:.16,kind:'shot',n:1,m:1,k:1.5,sp:17,r:11},{t:.38,at:.16,kind:'shot',n:1,m:1,k:1.5,sp:17,r:11},{t:.52,at:.22,kind:'shot',n:3,sprd:.24,m:.95,k:2.5,sp:17,r:11}],
    skill:{n:'箭雨',d:'一大片箭從天上落下來',cd:5.2,m:.75},
    forge:[[{k:'twin',n:'雙羽',d:'每次多射一支箭，每支的傷害剩七成二'},{k:'hawk',n:'獵隼',d:'箭會自己追敵人，攻擊傷害 +12%，會心率 +10%'}],
           [{k:'through',n:'穿楊',d:'箭可以再穿過兩個敵人'},{k:'boom',n:'爆羽',d:'第三箭打中會爆炸'}]]},
  dagger:{n:'雙蠍匕',d:'出手最快，很容易打出會心。要貼近一點。',atk:14.6,crit:.15,stat:{dodge:.12},cost:120,
    combo:[{t:.2,at:.07,kind:'arc',r:2.05,a:1.7,m:1,k:.8},{t:.2,at:.07,kind:'arc',r:2.05,a:1.7,m:1,k:.8,flip:1},{t:.2,at:.07,kind:'arc',r:2.05,a:1.7,m:1,k:.8},{t:.34,at:.12,kind:'line',r:2.7,w:1.3,m:2,k:3.5}],
    skill:{n:'影襲',d:'閃到最近的敵人背後連刺三下',cd:3.4,m:1.25},
    forge:[[{k:'venom',n:'毒牙',d:'打中會讓敵人中毒'},{k:'quick',n:'疾影',d:'連續打中會越打越快（最多快兩成四）'}],
           [{k:'back',n:'背刺',d:'從旁邊、背後打，傷害多七成'},{k:'fling',n:'殘影',d:'第四刀會多丟出兩把匕首'}]]},
  hammer:{n:'石王戰鎚',d:'慢，但是一鎚一大片，敵人會飛出去。',atk:35,crit:.04,cost:180,stat:{def:.12},
    combo:[{t:.62,at:.3,kind:'slam',off:1.7,r:2.15,m:1,k:8},{t:.62,at:.3,kind:'slam',off:1.7,r:2.15,m:1,k:8,flip:1},{t:.85,at:.42,kind:'slam',off:1.8,r:3,m:1.8,k:13}],
    skill:{n:'地裂',d:'往前劈出一條裂縫，打暈敵人（王只會變慢）',cd:5.4,m:2.1},
    forge:[[{k:'quake',n:'震地',d:'每一鎚外面再多一圈震波'},{k:'heavy',n:'重錘',d:'敵人飛得更遠，撞到牆會暈'}],
           [{k:'meteor',n:'隕石',d:'第三鎚會叫下一塊大石頭'},{k:'iron',n:'鐵壁',d:'揮鎚的時候受到的傷害少四成'}]]},
  staff:{n:'聖甲法杖',d:'放出會追人的光球，範圍跟技能都很強。',atk:17,crit:.05,cost:240,stat:{def:.1},
    combo:[{t:.42,at:.17,kind:'orb',n:1,m:1,k:1.5,sp:10,r:10},{t:.42,at:.17,kind:'orb',n:1,m:1,k:1.5,sp:10,r:10},{t:.6,at:.26,kind:'orb',n:3,sprd:.5,m:.9,k:2,sp:10,r:10}],
    skill:{n:'落日',d:'叫下一顆小太陽，砸出一片火海',cd:6,m:2.6},
    forge:[[{k:'double',n:'雙星',d:'每次多放一顆光球，每顆的傷害剩七成二'},{k:'big',n:'凝光',d:'光球變大，打中會炸開'}],
           [{k:'orbit',n:'環日',d:'兩顆日輪一直繞著你轉'},{k:'beam',n:'聚能',d:'每第四次攻擊放出一道光束'}]]}
};
DG.WORDER=['khopesh','spear','bow','dagger','hammer','staff'];
// 鍛造：+1～+5 要的材料
DG.FORGE=[{cu:2},{cu:3},{cu:3,ob:1},{cu:4,ob:1},{ob:2,au:1}];
DG.MATS={cu:{n:'銅砂',c:'#d98a4a'},ob:{n:'黑曜石',c:'#8d7bd6'},au:{n:'日金',c:'#ffd45a'}};
// 附刻詞條
DG.AFFIX={
  atk:{n:'攻擊力',v:[.05,.1],s:'atk',f:pct},crit:{n:'會心率',v:[.03,.07],s:'crit',f:pct},aspd:{n:'攻擊速度',v:[.04,.09],s:'aspd',f:pct},
  area:{n:'攻擊範圍',v:[.05,.12],s:'area',f:pct},sk:{n:'技能傷害',v:[.08,.18],s:'skill',f:pct},cd:{n:'技能冷卻',v:[.05,.1],s:'cdr',f:v=>'−'+pct(v)},
  knock:{n:'擊退力道',v:[.15,.35],s:'knock',f:pct},elite:{n:'對菁英和王的傷害',v:[.07,.15],s:'elite',f:pct},cdmg:{n:'會心傷害',v:[.12,.28],s:'cdmg',f:pct},hp:{n:'生命上限',v:[6,14],s:'hp',f:v=>'+'+Math.round(v)}
};

/* ---------- 加護 ---------- */
// v：三種稀有度的數字；第二級以後每級多三成
const G=DG.GODS={
  mazu:{n:'媽祖',s:'海浪・平安',c:'#63cdea',ic:'wave',hi:['風浪再大，也有靠岸的時候。','慢慢來，我看著你。','帶著平安符，就不怕迷路。']},
  guan:{n:'關聖帝君',s:'青龍・正氣',c:'#ef6a4c',ic:'blade',hi:['出手要快，心要正。','這一刀，借你。','過得了關，才走得遠。']},
  tiger:{n:'虎爺',s:'猛虎・咬錢',c:'#f5ac3d',ic:'claw',hi:['吼——','（虎爺甩了甩尾巴）','（虎爺叼來一枚銅板，放在你腳邊）']},
  yue:{n:'月老',s:'紅線・牽連',c:'#ff86b6',ic:'thread',hi:['緣分到了，誰也跑不掉。','來，一起綁起來。','單身的也可以拿，放心。']},
  wen:{n:'文昌帝君',s:'朱筆・會心',c:'#97a7ff',ic:'brush',hi:['看準了再下筆。','該記的重點，我都圈起來了。','考試跟打怪，都要先看題目。']},
  cai:{n:'財神',s:'元寶・金光',c:'#ffd658',ic:'ingot',hi:['小錢不去，大錢不來。','今天手氣不錯喔。','花掉的，會用別的樣子回來。']},
  lei:{n:'雷公',s:'天雷・連鎖',c:'#c7b0ff',ic:'bolt',hi:['站好，會有一點亮。','轟！嚇到你了吧。','這裡沒有天空？沒關係，我自己帶。']}
};
const B=DG.BOONS={}; // id → {g,slot,n,d(v),v,fx}
function boon(g,slot,id,n,v,d,o){ B[g+'_'+id]=Object.assign({id:g+'_'+id,g,slot,n,v,d},o); }
/* fx 裡的 hook：stat 加數值；hit(c) 攻擊打中；skillHit；skill 放技能；dash 翻滾開始；dashEnd；ult；kill；hurt；room 進房；clear 清房；tick(dt) */
boon('mazu','atk','hit','浪擊',[.25,.35,.48],v=>`攻擊打中時捲起小浪，周圍受到 ${pct(v)} 攻擊力的傷害，走路變慢`,{hit(c,v){ if(!c.g.icd('mzhit',.28)) return; c.g.aoe(c.m.x,c.m.z,1.9,v,{src:'boon',slow:[.45,1.6],fx:'wave'}); }});
boon('mazu','skill','sk','推潮',[.7,1,1.35],v=>`放技能時掀起大浪，把敵人推開，傷害 ${pct(v)}`,{skill(c,v){ c.g.aoe(c.x,c.z,4.2,v,{src:'boon',slow:[.45,2.2],knock:9,fx:'bigwave'}); }});
boon('mazu','dash','da','踏浪',[.55,.78,1.05],v=>`翻滾時濺起水花，碰到的敵人受到 ${pct(v)} 傷害，走路變慢`,{dash(c,v){ c.g.trail(v,{r:1.5,slow:[.5,2],fx:'splash'}); }});
boon('mazu','ult','ul','海不揚波',[10,15,21],v=>`大招讓全部敵人慢下來 5 秒，自己回 ${v} 點生命`,{ult(c,v){ c.g.heal(v); c.g.each(m=>c.g.slow(m,.55,5)); }});
boon('mazu','p','sh','平安護佑',[12,18,25],v=>`每進一間有敵人的房間，得到 ${v} 點護盾`,{room(c,v){ c.g.shield(v); }});
boon('mazu','p','re','潤澤',[2,3,4.5],v=>`每清完一間房回 ${v} 點生命，其他治療多三成`,{stat:v=>({heal:.3}),clear(c,v){ c.g.heal(v,1); }});
boon('mazu','p','lo','定風波',[.25,.35,.46],v=>`生命低於三成五時，受到的傷害少 ${pct(v)}`,{cap:.6,stat:v=>({lowDef:v})});

boon('guan','atk','hit','青龍斬',[.25,.38,.53],v=>`攻擊傷害 +${pct(v)}`,{stat:v=>({atkDmg:v})});
boon('guan','skill','sk','偃月',[.45,.66,.92],v=>`技能傷害 +${pct(v)}，範圍大兩成`,{stat:v=>({skill:v,skArea:.2})});
boon('guan','dash','da','單刀赴會',[.45,.66,.9],v=>`翻滾完的下一下一定會心，傷害再多 ${pct(v)}`,{dashEnd(c,v){ c.g.buff('sure',1.8,{v}); }});
boon('guan','ult','ul','義薄雲天',[.45,.65,.88],v=>`放完大招 6 秒內，攻擊力 +${pct(v)}`,{ult(c,v){ c.g.buff('guan',6,{stat:{atk:v}}); }});
boon('guan','p','gate','過關',[.012,.018,.025],v=>`每清完一間戰鬥房，攻擊力 +${+(v*100).toFixed(1)}%（這一趟都有效）`,{clear(c,v){ c.b.st=(c.b.st||0)+1; c.g.restat(); },stat:(v,b)=>({atk:v*(b.st||0)}),note:b=>b.st?`已經 ${b.st} 間`:''});
boon('guan','p','loy','忠義',[.2,.3,.42],v=>`對菁英和王的傷害 +${pct(v)}`,{stat:v=>({elite:v})});
boon('guan','p','full','赤膽',[.15,.22,.31],v=>`生命在八成以上時，攻擊力 +${pct(v)}`,{stat:v=>({fullAtk:v})});

boon('tiger','atk','hit','虎爪',[.95,1.35,1.85],v=>`每打中四下，虎爪多抓一下，傷害 ${pct(v)}`,{hit(c,v){ c.b.n=(c.b.n||0)+1; if(c.b.n%4) return; const all=c.g.has('duo_dragon'); if(all) c.g.aoe(c.m.x,c.m.z,3,v*1.5,{src:'boon',fx:'claw'}); else c.g.strike(c.m,v,{src:'boon',fx:'claw'}); }});
boon('tiger','skill','sk','猛虎撲',[1.25,1.75,2.35],v=>`放技能時，老虎的影子撲向最近的敵人，傷害 ${pct(v)}`,{skill(c,v){ const m=c.g.near(c.x,c.z,12); if(m) c.g.aoe(m.x,m.z,2.2,v,{src:'boon',knock:7,fx:'tiger'}); }});
boon('tiger','dash','da','穿虎洞',[.85,1.2,1.65],v=>`翻滾穿過敵人時，傷害 ${pct(v)}`,{dash(c,v){ c.g.trail(v,{r:1.25,knock:3,fx:'claw'}); }});
boon('tiger','ult','ul','虎嘯',[1.6,2.2,2.9],v=>`大招吼一聲，全部敵人暈 ${v} 秒（王只會變慢）`,{ult(c,v){ c.g.each(m=>c.g.stun(m,v)); }});
boon('tiger','p','coin','咬錢',[.16,.24,.33],v=>`打倒敵人有 ${pct(v)} 機率多掉沙幣`,{kill(c,v){ if(c.g.rnd()<v) c.g.drop('coin',c.m.x,c.m.z,3); }});
boon('tiger','p','cub','護駕',[.5,.72,.98],v=>`小虎跟著你，每兩秒咬一次敵人，傷害 ${pct(v)}`,{tick(c,v,dt){ c.g.cub(v,dt); }});
boon('tiger','p','step','貓步',[.08,.12,.17],v=>`走路快 ${pct(v)}，踩到機關只受一半傷害`,{stat:v=>({speed:v,trap:.5})});

boon('yue','atk','hit','牽線',[.15,.21,.29],v=>`打中會綁上紅線 5 秒。綁住的敵人，一個受傷，其他的也跟著受 ${pct(v)}`,{hit(c,v){ c.g.link(c.m,5,v); }});
boon('yue','skill','sk','紅線亂舞',[.18,.26,.36],v=>`技能會綁住周圍所有敵人。綁住的敵人受傷多 ${pct(v)}`,{skill(c,v){ c.g.each(m=>{ if(c.g.d2(m,c.x,c.z)<25) c.g.link(m,6,.12); }); },stat:v=>({linkDmg:v})});
boon('yue','dash','da','擦身而過',[2,3,4],v=>`翻滾時綁住最近的 ${v} 個敵人，並造成一半攻擊力的傷害`,{int:1,dashEnd(c,v){ c.g.nearest(c.x,c.z,7,v).forEach(m=>{ c.g.link(m,5,.22); c.g.strike(m,.5,{src:'boon',fx:'thread'}); }); }});
boon('yue','ult','ul','天作之合',[1.1,1.55,2.1],v=>`大招把敵人拉在一起綁好，傷害 ${pct(v)}`,{ult(c,v){ c.g.pull(c.x,c.z,9,7); c.g.each(m=>{ c.g.link(m,7,.25); c.g.strike(m,v,{src:'boon',fx:'thread'}); }); }});
boon('yue','p','book','姻緣簿',[.13,.19,.27],v=>`打綁住的敵人，會心率 +${pct(v)}`,{stat:v=>({linkCrit:v})});
boon('yue','p','red','喜糖',[1,1.5,2],v=>`打倒綁住的敵人回 ${v} 點生命（一間房最多 6 次）`,{kill(c,v){ if(c.m.link>0&&c.g.cap('red',6)) c.g.heal(v); }});
boon('yue','p','pair','成雙成對',[.1,.15,.21],v=>`攻擊有 ${pct(v)} 機率打兩次`,{stat:v=>({twice:v})});

boon('wen','atk','hit','朱批',[1,1.4,1.9],v=>`打中會畫一筆，畫滿五筆就炸開，傷害 ${pct(v)}`,{hit(c,v){ c.g.mark(c.m,v); }});
boon('wen','skill','sk','振筆疾書',[.18,.26,.36],v=>`技能冷卻 −${pct(v)}`,{stat:v=>({cdr:v})});
boon('wen','dash','da','墨影',[.8,1.15,1.55],v=>`翻滾時在原地留下墨影，一下子就爆開，傷害 ${pct(v)}`,{dash(c,v){ c.g.later(.45,()=>c.g.aoe(c.x,c.z,2.4,v,{src:'boon',fx:'ink'})); }});
boon('wen','ult','ul','金榜題名',[.22,.32,.44],v=>`放大招後技能馬上能用，8 秒內會心率 +${pct(v)}`,{ult(c,v){ c.g.skillReady(); c.g.buff('wen',8,{stat:{crit:v}}); }});
boon('wen','p','eye','過目不忘',[.08,.12,.17],v=>`會心率 +${pct(v)}`,{stat:v=>({crit:v})});
boon('wen','p','book','開卷有益',[.28,.42,.6],v=>`會心傷害 +${pct(v)}`,{stat:v=>({cdmg:v})});
boon('wen','p','flow','文思泉湧',[.3,.45,.62],v=>`打出會心時，技能冷卻少 ${v} 秒`,{hit(c,v){ if(c.crit) c.g.cool(v); }});

boon('cai','atk','hit','撒金',[.13,.19,.26],v=>`攻擊有 ${pct(v)} 機率撒出金幣，砸周圍的敵人（傷害 110%）`,{hit(c,v){ if(c.g.rnd()<v&&c.g.icd('gold',.1)) c.g.aoe(c.m.x,c.m.z,2.2,1.1,{src:'boon',fx:'gold'}); }});
boon('cai','skill','sk','散財',[.22,.33,.46],v=>`技能傷害 +${pct(v)}，打中的敵人會掉沙幣（一間房最多 10 枚）`,{stat:v=>({skill:v}),skillHit(c){ if(c.g.cap('scat',10)) c.g.drop('coin',c.m.x,c.m.z,1); }});
boon('cai','dash','da','財氣',[4,6,9],v=>`翻滾會把掉在地上的東西全部吸過來，並得到 ${v} 點護盾（一間房最多 8 次）`,{dash(c,v){ c.g.magnet(); if(c.g.W.on&&c.g.cap('cai_da',8)) c.g.shield(v,60); }});
boon('cai','ult','ul','五路進財',[.95,1.35,1.8],v=>`大招落下金元寶雨，每顆傷害 ${pct(v)}`,{ult(c,v){ for(let i=0;i<9;i++) c.g.later(.15+i*.13,()=>{ const m=c.g.anyMob(); if(m) c.g.fall(m.x,m.z,2.1,v,'ingot'); }); }});
boon('cai','p','rich','錢能通神',[.05,.07,.1],v=>`身上每 100 沙幣，攻擊力 +${pct(v)}（最多五成）`,{stat:(v,b,p)=>({atk:Math.min(.5,v*Math.floor((p?p.coin:0)/100))})});
boon('cai','p','deal','討價還價',[.15,.22,.3],v=>`商店便宜 ${pct(v)}`,{stat:v=>({shop:v})});
boon('cai','p','int','利滾利',[.07,.1,.14],v=>`每清完一間房，多拿手上沙幣的 ${pct(v)}（最多 25）`,{clear(c,v){ c.g.coin(Math.min(25,Math.ceil(c.g.P.coin*v))); }});

boon('lei','atk','hit','連環雷',[.24,.31,.4],v=>`打中會放出閃電，跳到附近三個敵人身上，各 ${pct(v)}；旁邊沒有別人就打回同一隻`,{hit(c,v){ if(c.g.icd('chain',.3)) c.g.chain(c.m,3,v); }});
boon('lei','skill','sk','落雷',[.8,1.15,1.55],v=>`放技能時落下三道雷，傷害 ${pct(v)}，重複打同一隻剩六成`,{skill(c,v){ const l=c.g.nearest(c.x,c.z,11,3); if(l.length) for(let i=0;i<3;i++) c.g.later(i*.14,()=>{ const m=l[i%l.length]; c.g.thunder(m.dead?(c.g.near(c.x,c.z,11)||m):m,i<l.length?v:v*.6); }); }});
boon('lei','dash','da','電光',[.7,1,1.35],v=>`翻滾停下來的地方放電，傷害 ${pct(v)}，敵人會麻一下`,{dashEnd(c,v){ c.g.aoe(c.x,c.z,2.6,v,{src:'boon',stun:.6,fx:'spark'}); }});
boon('lei','ult','ul','雷霆萬鈞',[.7,1,1.35],v=>`大招之後 4 秒，雷一直打，每道傷害 ${pct(v)}`,{ult(c,v){ for(let i=0;i<13;i++) c.g.later(.2+i*.3,()=>{ const m=c.g.anyMob(); if(m) c.g.thunder(m,v); }); }});
boon('lei','p','rain','雷雨',[.95,1.35,1.8],v=>`戰鬥中每 3 秒打一道雷，傷害 ${pct(v)}`,{tick(c,v,dt){ c.b.t=(c.b.t||0)+dt; if(c.b.t>3){ c.b.t=0; const m=c.g.anyMob(); if(m) c.g.thunder(m,v); } }});
boon('lei','p','cond','導電',[.13,.19,.27],v=>`被麻痺、變慢的敵人受傷多 ${pct(v)}`,{stat:v=>({slowDmg:v})});
boon('lei','p','fast','快如閃電',[.1,.15,.21],v=>`攻擊速度 +${pct(v)}`,{stat:v=>({aspd:v})});

/* 雙神加護：兩位的加護各有一個以上才會出現 */
function duo(id,a,b,n,d,o){ B['duo_'+id]=Object.assign({id:'duo_'+id,g:a,g2:b,slot:'p',duo:1,n,v:[1,1,1],d:()=>d},o); }
duo('storm','mazu','lei','海上雷雨','變慢的敵人被雷打中，傷害加倍',{});
duo('dragon','guan','tiger','龍虎','虎爪變成一大片，傷害再多一半',{});
duo('gift','yue','cai','聘金','綁住的敵人倒下時炸出金幣，傷害 130%',{kill(c){ if(c.m.link>0) c.g.aoe(c.m.x,c.m.z,2.6,1.3,{src:'boon',fx:'gold'}); }});
duo('both','wen','guan','文武雙全','會心傷害 +70%，會心率 +5%',{stat:()=>({cdmg:.7,crit:.05})});
duo('bite','tiger','cai','咬錢來','小虎傷害加倍，咬到會掉沙幣（一間房最多 8 枚）',{});
duo('boat','mazu','yue','同船共渡','有護盾時攻擊力 +28%',{stat:()=>({shAtk:.28})});
duo('idea','lei','wen','靈光一閃','朱批炸開時，同時打下一道雷（傷害 100%）',{});
duo('escort','mazu','guan','千里護航','生命上限 +35，攻擊力 +12%',{stat:()=>({hp:35,atk:.12})});
DG.RAR=[{n:'普通',c:'#cdbfa6'},{n:'稀有',c:'#6fc3ff'},{n:'史詩',c:'#d59bff'}];
DG.SLOT={atk:'攻擊',skill:'技能',dash:'翻滾',ult:'大招',p:'被動'};

/* ---------- 聖物 ---------- */
const R=DG.RELICS={};
function relic(id,n,r,ic,d,o){ R[id]=Object.assign({id,n,r,ic,d},o); }
relic('flask','駱駝水壺',1,'flask','生命上限 +20',{stat:()=>({hp:20}),get(c){ c.g.heal(20,1); }});
relic('mirror','缺角銅鏡',1,'mirror','每間房第一次受傷，只受一半',{room(c){ c.b.on=1; },guard:(c,d)=>{ if(c.b.on){ c.b.on=0; return d*.5; } return d; }});
relic('pin','聖甲蟲別針',1,'beetle','每進一間有敵人的房間，得到 8 點護盾',{room(c){ c.g.shield(8); }});
relic('glass','半個沙漏',1,'glass','技能冷卻 −12%',{stat:()=>({cdr:.12})});
relic('eye','獵隼之眼',1,'eye','會心率 +8%',{stat:()=>({crit:.08})});
relic('tooth','鱷魚牙',1,'tooth','會心傷害 +35%',{stat:()=>({cdmg:.35})});
relic('bell','商隊鈴鐺',1,'bell','商店便宜兩成',{stat:()=>({shop:.2})});
relic('magnet','磁石',1,'magnet','東西會自己飛過來，沙幣多一成五',{stat:()=>({magnet:4,coin:.15})});
relic('oil','火油瓶',2,'jar','爆炸傷害多六成，自己打破的罐子炸不到你',{stat:()=>({boom:.6,safe:1})});
relic('boots','蛇皮靴',1,'boot','走路快一成',{stat:()=>({speed:.1})});
relic('cape','隼羽披肩',2,'feather','翻滾次數 +1',{stat:()=>({dash:1})});
relic('sun','太陽石',2,'sun','攻擊有兩成機率讓敵人燒起來',{hit(c){ if(c.g.rnd()<.2) c.g.burn(c.m,.35,3); }});
relic('seed','綠洲種子',2,'sprout','每清完一間房回 4 點生命',{clear(c){ c.g.heal(4); }});
relic('whisker','黑貓的鬍鬚',2,'cat','一成機率閃過攻擊',{stat:()=>({dodge:.1})});
relic('lamp','守墓人的燈',1,'lamp','機關的傷害少六成',{stat:()=>({trap:.6})});
relic('glove','石王手套',2,'fist','擊退多五成，敵人撞牆的傷害加倍',{stat:()=>({knock:.5,wall:1})});
relic('cup','破口金杯',2,'cup','生命不到一半時，攻擊力 +22%',{stat:()=>({halfAtk:.22})});
relic('ring','雙頭蛇環',2,'ring','每打中十下，那一下傷害變三倍',{pre(c){ c.b.n=(c.b.n||0)+1; if(c.b.n%10===0) c.mul*=3; },note:b=>`${(b.n||0)%10} / 10`});
relic('map','老地圖',2,'map','尋寶房的寶物多一樣',{stat:()=>({hunt:1})});
relic('apron','銅婆婆的圍裙',2,'anvil','鍛造少用 1 份銅砂，馬上得到 3 份銅砂',{stat:()=>({forge:1}),get(c){ c.g.mat('cu',3); }});
relic('shell','小烏龜殼',2,'shell','受到的傷害少一成',{stat:()=>({def:.1})});
relic('corona','日冕碎片',2,'corona','大招充能快三成五',{stat:()=>({ult:.35})});
relic('lily','睡蓮',1,'lotus','綠洲回復的生命多一半',{stat:()=>({oasis:.5})});
relic('date','風乾椰棗',1,'date','每打倒 12 個敵人回 4 點生命',{kill(c){ c.b.n=(c.b.n||0)+1; if(c.b.n%12===0) c.g.heal(4); },note:b=>`${(b.n||0)%12} / 12`});
relic('conch','迴音貝殼',3,'conch','技能有三成機率再放一次（傷害一半）',{stat:()=>({echo:.3})});
relic('cactus','刺蝟仙人掌',2,'cactus','受傷時，周圍的敵人受到 150% 傷害',{hurt(c){ c.g.aoe(c.x,c.z,3,1.5,{src:'relic',fx:'thorn'}); }});
relic('belt','鬥士腰帶',2,'belt','敵人有五個以上時，攻擊力 +22%',{stat:()=>({crowd:.22})});
relic('shard','金面碎片',3,'mask','對菁英和王的傷害 +28%',{stat:()=>({elite:.28})});
relic('collar','沙貓項圈',1,'collar','每進一間有敵人的房間，得到 6 沙幣',{room(c){ c.g.coin(6); }});
relic('wick','不滅燈芯',3,'wick','倒下時原地站起來一次，回四成生命（用過就沒了）',{revive:.4});
/* 王的聖物：很強，但是有代價 */
function big(id,n,ic,d,o){ relic(id,n,4,ic,d,o); }
big('crown','日輪王冠','crown','攻擊力 +45%，但是綠洲不會回復生命',{stat:()=>({atk:.45,noOasis:1})});
big('sack','無底水囊','flask','翻滾次數 +2，但是生命上限 −20',{stat:()=>({dash:2,hp:-20})});
big('roll','滾日核心','sun','每 4 秒滾出一顆日輪撞敵人，傷害 260%',{tick(c,_,dt){ c.b.t=(c.b.t||0)+dt; if(c.b.t>4){ const m=c.g.near(c.x,c.z,13); if(m){ c.b.t=0; c.g.roller(m,2.6); } } }});
big('heart','金砂之心','ingot','得到的沙幣加倍，但是商店貴三成',{stat:()=>({coin:1,shop:-.3})});
big('faces','雙面面具','mask','每次選加護多一個選項，但是敵人生命多一成',{stat:()=>({pick:1,mobHp:.1})});
big('time','時之沙','glass','技能冷卻 −40%，但是大招充能慢三成',{stat:()=>({cdr:.4,ult:-.3})});
big('oath','守門人的誓言','shell','受到的傷害少三成，但是走路慢一成',{stat:()=>({def:.3,speed:-.1})});

/* ---------- 怪物 ---------- */
// hp、dmg 是第一層的數字；w 出現的份量；c 幾隻算一隻；fl 出現的樓層
DG.MOBS={
  scarab:{n:'聖甲蟲',fl:[1,2,3],hp:26,dmg:7,sp:3.5,r:.42,cost:1,card:'hp',d:'一整群一起跑過來。'},
  mummy:{n:'繃帶小子',fl:[1,2],hp:74,dmg:12,sp:1.75,r:.5,cost:2,d:'走很慢，抱一下很痛。繃帶是自己綁的，有點鬆。'},
  scorpion:{n:'沙蠍',fl:[1,2],hp:58,dmg:13,sp:2.7,r:.55,cost:2,d:'尾巴翹起來的時候，就要往旁邊閃。'},
  jar:{n:'陶罐怪',fl:[1,2,3],hp:36,dmg:20,sp:2.9,r:.45,cost:1.5,d:'跑到你旁邊就爆炸。炸到別的怪也算。'},
  cobra:{n:'眼鏡蛇',fl:[1,2],hp:44,dmg:10,sp:1.6,r:.45,cost:2,d:'躲在後面吐毒。'},
  croc:{n:'鱷魚兵',fl:[2,3],hp:110,dmg:17,sp:2.3,r:.62,cost:3,d:'咬之前會先張開嘴巴，看清楚再走。'},
  vase:{n:'水缸靈',fl:[2,3],hp:62,dmg:14,sp:1.7,r:.5,cost:2.5,d:'把水球丟得高高的，落下來一灘。'},
  lotus:{n:'蓮花巫',fl:[2,3],hp:56,dmg:8,sp:1.9,r:.45,cost:3,d:'會幫同伴補血。先打牠。'},
  falcon:{n:'聖隼',fl:[2,3],hp:48,dmg:15,sp:3.4,r:.45,cost:2.5,d:'飛起來看準了才衝。地上有影子。'},
  roller:{n:'滾球甲蟲',fl:[2,3],hp:88,dmg:19,sp:2,r:.6,cost:3,d:'推著一顆大球直直滾，撞到牆會暈。'},
  jackal:{n:'胡狼衛兵',fl:[3],hp:125,dmg:20,sp:2.5,r:.58,cost:3.5,d:'拿著盾牌，從正面打不太痛。繞到後面。'},
  priest:{n:'日輪祭司',fl:[3],hp:78,dmg:18,sp:1.7,r:.48,cost:3.5,d:'光束出來之前，地上會先亮一條線。'},
  djinn:{n:'沙靈',fl:[3],hp:82,dmg:17,sp:3,r:.5,cost:3,d:'一下子在這裡，一下子在那裡。'},
  golem:{n:'石像守衛',fl:[3],hp:210,dmg:26,sp:1.35,r:.85,cost:5,d:'很慢、很重，拳頭落下來一大圈。'},
  dummy:{n:'稻草人',aux:1,fl:[],hp:1e7,dmg:0,sp:0,r:.45,cost:9,d:''},
  queen:{n:'大蠍后',boss:1,fl:[1],hp:1250,dmg:17,sp:2.3,r:1.35,d:'流沙長廊的主人。脾氣很大，聽說是因為沒睡飽。'},
  sunbug:{n:'滾日聖甲',boss:1,fl:[2],hp:2500,dmg:21,sp:2,r:1.4,d:'每天推著太陽走一圈，已經推了三千年，沒請過假。'},
  mask:{n:'金面王',boss:1,fl:[3],hp:4400,dmg:25,sp:2.2,r:1.5,d:'把日光鎖在金字塔底下的王。他只是怕黑。'}
};
/* 平衡旋鈕：機器人跑過的數字，見 tools/dungeon/sim.cjs */
DG.BAL={hp:1.76,boss:1.95,dmg:.8,bdmg:.64,bud:1.6};
DG.BOSS=['queen','sunbug','mask'];
DG.FLOOR=[{n:'流沙長廊',sub:'第一層',hp:1,dmg:1},{n:'聖池地宮',sub:'第二層',hp:1.85,dmg:1.22},{n:'金面王室',sub:'第三層',hp:3.3,dmg:1.45}];
// 菁英詞綴
DG.ELITE={
  giant:{n:'巨大',d:'又大又耐打',hp:1.5,size:1.35},swift:{n:'迅捷',d:'跑得快、打得快',sp:1.45,rate:1.4},
  guard:{n:'護盾',d:'有一層護盾，過一陣子會再長出來'},split:{n:'分裂',d:'倒下會跑出三隻小聖甲蟲'},
  burn:{n:'烈火',d:'走過的地方會起火'},boom:{n:'爆裂',d:'倒下會爆炸，記得離遠一點'}
};

/* ---------- 怪物卡 ---------- */
const C3=(a,b,c)=>[a,b,c];
DG.CARDS={
  scarab:{v:C3(6,9,13),d:v=>`生命上限 +${v}`,stat:v=>({hp:v})},
  mummy:{v:C3(.03,.045,.065),d:v=>`受到的傷害少 ${+(v*100).toFixed(1)}%`,stat:v=>({def:v})},
  scorpion:{v:C3(.03,.045,.065),d:v=>`會心率 +${+(v*100).toFixed(1)}%`,stat:v=>({crit:v})},
  jar:{v:C3(.15,.25,.38),d:v=>`爆炸傷害 +${pct(v)}`,stat:v=>({boom:v})},
  cobra:{v:C3(.08,.12,.18),d:v=>`攻擊有 ${pct(v)} 機率讓敵人中毒`,hit(c,v){ if(c.g.rnd()<v) c.g.poison(c.m,.4,3); }},
  croc:{v:C3(.03,.045,.065),d:v=>`攻擊力 +${+(v*100).toFixed(1)}%`,stat:v=>({atk:v})},
  vase:{v:C3(4,6,9),d:v=>`每進一間有敵人的房間，得到 ${v} 點護盾`,room(c,v){ c.g.shield(v); }},
  lotus:{v:C3(1,1.5,2.2),d:v=>`每清完一間房回 ${v} 點生命`,clear(c,v){ c.g.heal(v); }},
  falcon:{v:C3(.03,.045,.065),d:v=>`走路快 ${+(v*100).toFixed(1)}%`,stat:v=>({speed:v})},
  roller:{v:C3(.25,.4,.6),d:v=>`敵人撞牆的傷害 +${pct(v)}`,stat:v=>({wall:v})},
  jackal:{v:C3(.06,.09,.13),d:v=>`對菁英和王的傷害 +${pct(v)}`,stat:v=>({elite:v})},
  priest:{v:C3(.06,.09,.13),d:v=>`技能傷害 +${pct(v)}`,stat:v=>({skill:v})},
  djinn:{v:C3(.02,.03,.045),d:v=>`閃過攻擊的機率 +${+(v*100).toFixed(1)}%`,stat:v=>({dodge:v})},
  golem:{v:C3(.05,.075,.11),d:v=>`攻擊範圍 +${+(v*100).toFixed(1)}%`,stat:v=>({area:v})},
  queen:{v:C3(.05,.075,.11),d:v=>`攻擊速度 +${+(v*100).toFixed(1)}%`,stat:v=>({aspd:v})},
  sunbug:{v:C3(.15,.22,.32),d:v=>`大招充能快 ${pct(v)}`,stat:v=>({ult:v})},
  mask:{v:C3(.06,.09,.13),d:v=>`攻擊力 +${pct(v)}`,stat:v=>({atk:v})}
};

/* ---------- 營地的研究（小砂） ---------- */
DG.TALENT=[
  {k:'hp',n:'多吃一碗',d:l=>`生命上限 +${8*l}`,max:5,cost:[20,35,55,80,110],stat:l=>({hp:8*l})},
  {k:'atk',n:'手勁',d:l=>`攻擊力 +${4*l}%`,max:5,cost:[25,45,70,100,140],stat:l=>({atk:.04*l})},
  {k:'coin',n:'零用錢',d:l=>`一開始多 ${20*l} 沙幣`,max:3,cost:[15,30,50]},
  {k:'heal',n:'隨身水壺',d:l=>`每清完一間房回 ${l} 點生命`,max:3,cost:[30,60,100]},
  {k:'forge',n:'撿銅砂',d:l=>`一開始多 ${2*l} 份銅砂`,max:2,cost:[30,60]},
  {k:'reroll',n:'再想一下',d:l=>`每趟可以重抽 ${l} 次`,max:3,cost:[25,50,90]},
  {k:'luck',n:'好手氣',d:l=>`加護比較容易出稀有的（機會多 ${l*9}%）`,max:3,cost:[35,65,110]},
  {k:'slot',n:'卡片夾',d:l=>`可以插 ${1+l} 張怪物卡`,max:2,cost:[40,110]},
  {k:'start',n:'行前準備',d:()=>'出發前先選一樣聖物',max:1,cost:[90]},
  {k:'dash',n:'多滾一圈',d:()=>'翻滾次數 +1',max:1,cost:[130],stat:l=>({dash:l})},
  {k:'revive',n:'爬起來',d:()=>'倒下時可以站起來一次，回三成生命',max:1,cost:[160]}
];
/* 難度沙漏 */
DG.HEAT=['剛剛好的難度','敵人生命多一成五','菁英出現得更多','敵人傷害多一成五','綠洲回的生命少三成','機關更快、更痛','王的生命多兩成五，出招更快','商店貴兩成','每間戰鬥房多來一波'];

/* ---------- 房間 ---------- */
DG.ROOM={
  fight:{n:'戰鬥',ic:'swords',c:'#e8a45a',d:'打完就有門口寫的獎勵'},
  elite:{n:'菁英',ic:'crown',c:'#ff7a5a',d:'很強的敵人，一定掉聖物'},
  treasure:{n:'尋寶',ic:'chest',c:'#ffd45a',d:'找得到就是你的'},
  shop:{n:'商店',ic:'camel',c:'#8fd07a',d:'阿薩爺爺的駱駝商隊'},
  forge:{n:'鍛造爐',ic:'anvil',c:'#ff9a4a',d:'把武器打得更好'},
  rest:{n:'綠洲',ic:'palm',c:'#6fd6c0',d:'休息，或是練功'},
  event:{n:'奇遇',ic:'ask',c:'#b9a4ff',d:'不知道會遇到什麼'},
  trial:{n:'試煉',ic:'skullless',c:'#ff5f8a',d:'一波比一波難，可以見好就收'},
  boss:{n:'王',ic:'mask',c:'#ffcf4a',d:'這一層的主人'},
  gate:{n:'入口',ic:'sun',c:'#ffd45a',d:''},
  secret:{n:'藏寶室',ic:'key',c:'#fff2a0',d:'三片破地圖拼起來的地方'}
};
DG.REWARD={
  boon:{n:'加護'},level:{n:'香火',ic:'incense',c:'#ffb27a',d:'一個加護升一級'},coin:{n:'沙幣',ic:'coin',c:'#ffd45a',d:'一大袋沙幣'},
  mat:{n:'鍛造材料',ic:'ore',c:'#d98a4a',d:'銅砂和黑曜石'},hp:{n:'生命上限',ic:'heart',c:'#ff7a7a',d:'生命上限 +12，順便回一點'},relic:{n:'聖物',ic:'relic',c:'#9fe0c8',d:'一樣聖物'}
};

/* ---------- 奇遇 ---------- */
/* do(g) 回傳一句話；ok(g) 選得到的條件 */
DG.EVENTS=[
  {k:'mummy',n:'打瞌睡的繃帶小子',t:'一個繃帶小子坐在牆邊打瞌睡，繃帶拖了一地。旁邊放著一個小盒子。',o:[
    {n:'輕輕把盒子拿走',d:'六成拿到聖物，四成把他吵醒',do:g=>{ if(g.rnd()<.6) return g.giveRelic('他翻了個身，繼續睡。你拿到了'); g.hurtRaw(12); return '他醒了，抱了你一下。好痛（生命 −12）。盒子裡其實是他的早餐。'; }},
    {n:'幫他把繃帶綁好',d:'花 15 沙幣買新繃帶，生命上限 +10',ok:g=>g.P.coin>=15,do:g=>{ g.coin(-15); g.maxHp(10); return '他迷迷糊糊地說了聲謝謝，把護身符掛在你身上（生命上限 +10）。'; }},
    {n:'坐下來一起睡',d:'回兩成五的生命',do:g=>{ g.heal(g.P.maxHp*.25); return '你們靠著牆睡了一下。醒來的時候，他的毯子蓋在你身上。'; }}]},
  {k:'sphinx',n:'守日獅的謎語',t:'石獅子睜開一隻眼睛：「答對，就給你。答錯，我就繼續睡。」',riddle:1,o:[]},
  {k:'well',n:'許願井',t:'一口乾掉的井。井邊寫著：「一次一枚，心誠則靈。大聲一點也可以。」',o:[
    {n:'丟 30 沙幣',d:'得到一個加護',ok:g=>g.P.coin>=30,do:g=>{ g.coin(-30); g.then('boon'); return '井底傳來一聲「咚」。過了很久，又傳來一聲「好喔」。'; }},
    {n:'丟 1 沙幣，然後很大聲',d:'三成機率有回應',ok:g=>g.P.coin>=1,do:g=>{ g.coin(-1); if(g.rnd()<.3){ g.coin(45); return '「好了好了聽到了！」井裡丟出一袋沙幣（+45）。'; } return '回音回來了。井說：「你也是。」'; }},
    {n:'探頭看看',d:'也許會看到什麼',do:g=>{ g.mat('cu',2); return '井底躺著別人掉的銅砂，你用繩子勾了上來（銅砂 +2）。'; }}]},
  {k:'cat',n:'沙貓',t:'一隻耳朵很大的貓擋在路中間，看著你，尾巴慢慢地晃。',o:[
    {n:'摸摸牠',d:'一半機率被蹭，一半機率被抓',do:g=>{ if(g.rnd()<.5){ g.heal(18); return '牠蹭了你一下，呼嚕呼嚕的。你覺得好多了（生命 +18）。'; } g.hurtRaw(6); return '牠抓了你一下，然後若無其事地舔爪子（生命 −6）。這就是貓。'; }},
    {n:'給牠 20 沙幣買魚',d:'牠好像知道什麼',ok:g=>g.P.coin>=20,do:g=>{ g.coin(-20); g.shard(1); return '牠叼來一片破地圖，放在你腳邊，走了。'; }},
    {n:'讓牠先過',d:'不打擾',do:g=>{ g.P.reroll++; return '牠回頭看了你一眼。你忽然覺得運氣變好了（重抽次數 +1）。'; }}]},
  {k:'forge',n:'還有餘溫的爐子',t:'角落有一座小爐子，火還沒全熄。旁邊的木牌寫著：「用完請關火。——銅婆婆」',o:[
    {n:'自己動手打一下',d:'武器 +1，受到 10 點傷害',ok:g=>g.P.wlv<5,do:g=>{ g.hurtRaw(10); g.weaponUp(); return '你燙到手，但是武器真的變好了（武器 +1、生命 −10）。'; }},
    {n:'撿旁邊的碎料',d:'銅砂 +3',do:g=>{ g.mat('cu',3); return '你順手把火關了（銅砂 +3）。'; }}]},
  {k:'wall',n:'剝落的壁畫',t:'牆上畫著一個人跟太陽下棋。棋盤下面有一行小字：「輸的人去推球。」',o:[
    {n:'仔細看完整面牆',d:'一個加護升一級',ok:g=>g.boonCount()>0,do:g=>{ g.then('level'); return '你看懂了一點點。比昨天多一點點，也很好。'; }},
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
    {n:'幫忙把沙漏洗乾淨',d:'技能會快一點',do:g=>{ g.P.extra.cdr=(g.P.extra.cdr||0)+.08; g.restat(); return '洗乾淨的沙漏漏得特別順，你也跟著順了（技能冷卻 −8%）。'; }}]},
  {k:'statue',n:'缺一隻手的石像',t:'石像舉著一隻手，另一隻掉在地上，手指還比著「一」。',o:[
    {n:'幫他接回去',d:'他會教你一招',do:g=>{ g.P.extra.atk=(g.P.extra.atk||0)+.08; g.restat(); return '石像握了握拳頭，很滿意，順便調整了你的姿勢（攻擊力 +8%）。'; }},
    {n:'撿走，當抓背的',d:'攻擊範圍 +10%',do:g=>{ g.P.extra.area=(g.P.extra.area||0)+.1; g.restat(); return '意外地順手（攻擊範圍 +10%）。背後好像有人在嘆氣。'; }}]},
  {k:'delivery',n:'千年外送',t:'一個便當盒放在門口，上面的紙條寫著：「三樓金面王室，麻煩幫我拿上去。放很久了，不好意思。」',o:[
    {n:'幫忙送',d:'帶著走，見到金面王時會有用',ok:g=>!g.P.flags.bento,do:g=>{ g.P.flags.bento=1; return '你把便當盒背在身上。有點重，還有一點香。'; }},
    {n:'自己吃掉',d:'回三成五的生命',do:g=>{ g.heal(g.P.maxHp*.35); return '放了三千年還是熱的。這是什麼保溫盒？'; }}]},
  {k:'lotus',n:'會說話的睡蓮',t:'水面上的睡蓮打開一半：「噓——我在練習安靜。你要不要也安靜一下？」',o:[
    {n:'跟著深呼吸',d:'生命上限 +8',do:g=>{ g.maxHp(8); return '吸——吐——。你忽然發現自己剛剛一直咬著牙（生命上限 +8）。'; }},
    {n:'問牠路',d:'得到一片破地圖',do:g=>{ g.shard(1); return '「我又不會走路。」牠想了想，從花瓣底下推出一片破地圖。'; }}]},
  {k:'mirror',n:'照得到明天的鏡子',t:'鏡子裡的你，手上拿著不一樣的武器，看起來有點得意。',o:[
    {n:'伸手去拿',d:'武器附刻一條詞條',ok:g=>g.P.affix.length<3,do:g=>{ const a=g.addAffix(); return a?`鏡子裡的你笑了一下，武器上多了一行字：${a}。`:'武器上已經刻滿了，鏡子裡的你聳聳肩。'; }},
    {n:'跟他揮揮手',d:'回 15 點生命',do:g=>{ g.heal(15); return '他也跟你揮揮手，嘴型說的是：「等一下小心左邊。」（生命 +15）'; }}]},
  {k:'boulder',n:'推球的甲蟲',t:'一隻老甲蟲推著比牠大十倍的球，停下來喘氣：「上坡……永遠都是上坡……」',o:[
    {n:'幫牠推一段',d:'走路快 6%',do:g=>{ g.P.extra.speed=(g.P.extra.speed||0)+.06; g.restat(); return '推完這一段，你的腿好像更有力了（走路快 6%）。牠說：「明天同一時間？」'; }},
    {n:'問牠球裡面是什麼',d:'有點危險的好奇心',do:g=>{ if(g.rnd()<.65){ g.mat('ob',2); return '「我也不知道欸。」你們一起敲開，裡面是黑曜石（黑曜石 +2）。'; } g.hurtRaw(14); return '「別敲——」球滾了下來。你變得扁扁的（生命 −14）。'; }}]}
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
