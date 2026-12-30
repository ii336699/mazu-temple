// node tools/test/unit/annie-welcome.test.cjs [public directory]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
const part=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert.ok(i>=0&&j>i,a);return html.slice(i,j)};
const script=[
  part('const today=()=>{ try{ return dayN();','\n'),
  part('let anDemo=null','function anMax()'),
  part('/* Annie 回鎮。','function anFamily()'),
  part('function talk(n){','HANDLERS.lfNpcTalk='),
  part('function anSandbox(s=1','function anTestMenu()'),
  part('HANDLERS.anDemoDay=','HANDLERS.anRank='),
  '({login:anLoginTick,first:anFirstLoginDay,shop:anWelcomeStore,line:anWelcomeLine,talk,hello:()=>anSceneLines("hello"),open:()=>anRun("hello"),sandbox:anSandbox,progress:annieState})'
].join('\n');
const eve=Date.parse('2026-12-31T23:59:59+08:00'),no=()=>{};
function player(lf={},time=eve){
  const c={me:{sp:false},meAv:{},bag:{lf,coins:0},LF:()=>lf,SAVE:{on:true,sid:'active'},firstVisitPending:false,document:{hidden:false},
    localStorage:{getItem:()=>null},Date:{now:()=>c.time},time,MZ_YUNHU_ON:true,save:()=>c.saves++,saves:0,clearTimeout:no,setTimeout:no,fullSave:no,
    HANDLERS:{},QON:false,QS:()=>({}),qNow:()=>null,NR:id=>(lf.npc??={})[id]??={a:0,r:0},tier:()=>0,
    TOWNX:{on:true},TEMPLE_L:{},TEMPLE_G:['廟裡見'],GF:{10:1,30:2,60:4},GIFTS:{10:[200,0]},ROOMX:null,
    npcSheet:(n,t)=>c.last=t,tone:no,toast:no,anTestMenu:no,anPage:(k,t,body)=>{c.page=body;c.sheetKind='lfNpcAn'+k},anSay:t=>t,anRow:()=>'',anBtn:()=>'',sheetBody:{},anVisit:()=>true,anAlbum:no};
  c.window=c;const api=vm.runInNewContext(script,c);
  return Object.assign(api,{c,lf,speak:id=>{c.last='';api.talk({id,n:id,L:[['平日對話']]});return c.last}});
}
test('首日按角色完成登入開始，不需要走到 NPC 旁或接任務，也不在讀取前寫入',()=>{
  const {c,lf,login,first}=player();
  c.firstVisitPending=true;login();c.firstVisitPending=false;
  c.SAVE.migrate=true;login();c.SAVE.migrate=false;
  c.SAVE.dead=true;login();c.SAVE.dead=false;
  c.SAVE.sid='';login();c.SAVE.sid='new';
  c.document.hidden=true;login();c.document.hidden=false;
  c.MZ_YUNHU_ON=false;login();c.MZ_YUNHU_ON=true;
  c.localStorage.getItem=()=> 'pending';login();assert.equal(lf.annie,undefined);
  c.time+=550;c.localStorage.getItem=()=>null;login();login();
  assert.equal(c.saves,1);assert.equal(lf.annie.s,0);assert.equal(first(),true);
  assert.ok(html.includes('anLoginTick();anShotTick()'));
});
test('首日閒聊次數、同一天重登、跨台灣午夜、另一位玩家首日',()=>{
  const p=player();p.login();const day=p.lf.annie.welcomeDay;
  assert.match(p.speak('po'),/我孫女 Annie/);
  const q=player(JSON.parse(JSON.stringify(p.lf)));q.login();
  assert.match(q.speak('po'),/早餐/);assert.equal(q.speak('po'),'平日對話');
  for(const id of ['lin','kai','tu','pang']){
    assert.match(q.speak(id),/Annie|晴子/);assert.equal(q.speak(id),'平日對話');assert.equal(q.lf.npc[id].a,1)
  }
  assert.equal(q.speak('wang'),'平日對話');
  q.c.time+=1000;q.login();assert.equal(q.first(),false);
  assert.equal(q.speak('k_photo_0'),'平日對話');assert.equal(q.speak('po'),'平日對話');assert.equal(q.lf.npc.po.a,2);
  const next=player(JSON.parse(JSON.stringify(q.lf)),eve+86400000);next.login();assert.equal(next.first(),false);
  assert.equal(next.lf.annie.welcomeDay,day);assert.equal(next.speak('k_beauty_0'),'平日對話');
  const other=player({},eve+86400000);other.login();assert.match(other.speak('k_beauty_0'),/剪給你比/);
});
test('已接、已完成的角色不上鎖，不吃掉丘陵任務與好感贈禮',()=>{
  for(const s of [1,2]){
    const p=player({annie:{s,photos:s===1?63:8191,peak:78,road:2},npc:{po:{a:9,d:0,r:0}}});p.login();
    let count=0;p.c.QON=true;p.c.QS=()=>({moon_main:{s:8}});p.c.qNow=()=>({t:'💬 阿嬤',f:()=>count++});
    p.speak('po');assert.equal(count,1);assert.equal(p.lf.annie.welcomeRead,undefined);
    p.c.QON=false;assert.match(p.speak('po'),/我孫女 Annie.*這個送你/);assert.equal(p.c.bag.coins,200);
    assert.equal(p.lf.annie.s,s);assert.equal(p.lf.annie.photos,s===1?63:8191);assert.equal(p.lf.annie.road,2);
  }
});
test('兩家店不改動原對話陣列，室內和街頭共用已聽標記',()=>{
  const p=player(),original=Object.freeze([[0,'原本的服務']]);p.login();
  const lines=p.shop('tw:photo',original);assert.equal(lines.length,2);assert.match(lines[1][1],/知名髮型設計師/);
  assert.equal(p.shop('tw:photo',original),original);assert.equal(p.speak('k_photo_0'),'平日對話');
  assert.match(p.speak('k_beauty_0'),/Annie/);assert.equal(p.shop('tw:beauty',original),original);
  assert.equal(p.shop('tw:book',original),original);
  assert.ok(html.includes('lines=anWelcomeStore(k,lines); const openAt='));
});
test('首日介紹有姓名、留學與祖孫關係，跨日未接任務仍有簡短初見',()=>{
  const p=player();p.login();p.open();assert.match(p.c.page,/我叫 Annie.*晴子阿嬤的孫女.*國外.*髮型設計/);
  const intro=p.hello();p.c.time+=1000;
  for(let i=3;i<intro.length;i+=3){p.c.HANDLERS.anLine('1');assert.equal(p.lf.annie.s,0)}
  p.c.HANDLERS.anLine('1');assert.equal(p.lf.annie.s,1);
  assert.doesNotMatch(JSON.stringify(p.hello()),/一整袋|拿雜誌/);
  assert.match(JSON.stringify(p.hello()),/我是 Annie/);
});
test('主委試玩、模擬隔天只影響副本',()=>{
  const p=player({annie:{s:2,photos:8191,welcomeDay:100,welcomeRead:2}});
  p.c.me.sp=true;const prior=JSON.stringify(p.lf);p.sandbox(0);
  assert.ok(p.first());assert.match(p.line('po'),/Annie/);
  p.c.HANDLERS.anDemoDay();assert.equal(p.first(),false);assert.equal(p.line('tu'),'');
  assert.equal(JSON.stringify(p.lf),prior);assert.equal(p.c.saves,0);
});
test('動態相簿和兩張角色圖都已啟用',()=>{
  assert.ok(html.includes('const annieMedia=true;'));
  assert.ok(!html.includes('小鎮拾光　／　文字相簿'));
  for(const name of ['icon.webp','family.webp'])assert.ok(html.includes('/annie/'+name));
  assert.ok(html.includes('preload="metadata"'));assert.ok(html.includes('anReleaseVideo()'));
});
