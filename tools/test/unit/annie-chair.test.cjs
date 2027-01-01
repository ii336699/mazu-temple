// node tools/test/unit/annie-chair.test.cjs [public directory]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=file=>fs.readFileSync(path.join(root,file),'utf8'),html=read('index.html');
function section(a,b){
  const i=html.indexOf(a),j=html.indexOf(b,i);
  assert.ok(i>=0&&j>i,'找不到 '+a);
  return html.slice(i,j);
}
const start=html.indexOf('const annieCards=['),end=html.indexOf('/* end Annie street quest */',start);
assert.ok(start>0&&end>start);
const src=[
  section('const GI=()=>','const EN_SHOP='),
  section('const FISH=[\n ["tilapia"','const RW={1:10'),
  section('const INGD=()=>','const needName=n=>'),
  section('const DIGS=[ /* id, name','// 老王的五件'),
  section('function hillReserve58(', 'function lakePrice('),
  section('function lmTalk(','/* the mushroom: just like the forest'),
  section('const annieSubjects=', '/* 戀與深淵 · 借照結束 */'),
  html.slice(start,end)
].join('\n');
const noop=()=>{};
function harness(sp=true){
  const calls=[],warnings=[],h={},d={annie:{s:1,photos:27},npc:{annie:{a:74}},gi:{'dig:honey':3,'dig:hill27':1,'ck:4':1,'dig:yh_dig_20':1,'dig:paper':1},ing:{sugar:3},inv:[['carp',37]],yst:'cloudlake save',own:{h1:88}};
  const me={sp,look:[0,17,1]},av={seat:-1,pos:{x:10,y:20},target:{copy:noop},moveTo:noop,setLook:l=>calls.push('preview'+l[1])};
  const L={},r={k:null,gates:{homeMoon:{land:[0,92.2]},moonHome:{land:[67,-277.4]}},goTo:async(to,land)=>{calls.push(to);assert.deepEqual(land,to==='home'?r.gates.moonHome.land:r.gates.homeMoon.land);r.k=to==='home'?null:to;return true}};
  const lake={on:false,leave(){calls.push('leave');lake.on=false;r.k=null}};
  const c={me,meAv:av,window:null,console:{warn:noop},HANDLERS:h,bag:{coins:5,lf:d},L,LIFE:L,LF:()=>d,LM:{},MZIMG:p=>p,Hill59:{base:""},fishIcon:id=>id,IV:{},PROF:{},SHOPX:{},ISL:{},
    MZ_YUNHU_ON:1,MZ_REGX:r,MZ_YH:lake,MZ_YHGO:async()=>{assert.equal(r.k,null);calls.push('enter');lake.on=true;r.k='cloudlake';return true},
    miniOpen:false,customizing:false,myFly:0,F:null,releaseInput35:noop,stopFollow:noop,tapMark:{},pendingStation:null,sheetBody:{},
    save:()=>assert.fail('寫入正式進度'),fullSave:()=>assert.fail('上傳測試副本'),NR:id=>d.npc[id],today:()=>321,
    closeSheet:()=>{L.annieExit?.();c.sheetKind=null},openSheet:(k,t,s)=>{c.sheetKind=k;c.text=s},sheetKind:null,esc:String,
    annieWarp:()=>true,annieTown16:()=>true,annieNpc:()=>null,annieCut:noop,
    toast:m=>warnings.push(m),document:{body:{classList:{add:noop,remove:noop}}},setTimeout:noop,clearTimeout:noop,
    updateStandBtn:noop,pvSpin:0,pvYaw:0,pvMode:'full',sanitizeLook:l=>l,AnnieHair:{dress:(l,id)=>Object.assign(l.slice(),{1:id}),grant:()=>assert.fail('發放到原存檔'),wear:()=>assert.fail('改動原造型')},HAIRS:Array.from({length:90},(_,i)=>'款式'+i)};
  c.window=c;
  for(const file of ['v35/moon67/dig/items.js','three-maps/lakewild/data.js'])vm.runInNewContext(read(file),c);
  function hear(limit=32){
    let n=0;while(c.sheetKind==='lmTalk'&&n<limit){n++;h.lmNext()}
    return n;
  }
  function click(label){
    const b=[...c.text.matchAll(/data-act="(\w+)" data-v="([^"]*)"[^>]*>([^<]*)<\/button>/g)].find(m=>m[3].includes(label));
    assert.ok(b,label+' 不在 '+c.text);
    h[b[1]](b[2]);
  }
  const a=vm.runInNewContext(src+'\n;({state:annieState,active:annieTesting,friend:anFriend,demo:()=>anDemo,preview:()=>anTry,borrow:annieBorrow,asked:anAsked,has:annieHas,need:annieNeed,cards:annieCards})',c);
  return {c,a,h,calls,r,lake,me,d,warnings,hear,click};
}
test('主委工具僅在測試站出現，普通玩家無法用事件開啟',async()=>{
  assert.match(html,/window.MZ_YUNHU_ON\?.{0,140}ctTile\("anMoon".*ctTile\("anLake".*ctTile\("anTest"/);
  for(const sp of [false,true]){
    const {c,a,h,calls}=harness(sp);if(sp)c.MZ_YUNHU_ON=0;
    h.anTest();h.anStart('style');h.anWarp();await h.anMoon();await h.anLake();
    assert.equal(c.sheetKind,null);assert.equal(a.active(),false);assert.deepEqual(calls,[]);
  }
});
test('主委從小鎮直達丘陵、雲湖和返回，全程使用既有離場和載入流程',async()=>{
  const {h,calls,r,lake,d}=harness();const before=JSON.stringify(d);
  assert.ok(await h.anMoon());assert.equal(r.k,'moon');
  assert.ok(await h.anLake());assert.equal(r.k,'cloudlake');assert.ok(lake.on);
  assert.ok(await h.anMoon());assert.ok(!lake.on);assert.equal(r.k,'moon');
  assert.ok(await h.anTown());assert.equal(r.k,null);
  assert.ok(await h.anLake());assert.ok(await h.anTown());assert.equal(r.k,null);
  assert.deepEqual(calls,['moon','home','enter','leave','moon','home','enter','leave']);
  assert.equal(JSON.stringify(d),before);
});
test('同一地圖、遊戲中、讀取中、連按及載入失敗',async()=>{
  const {h,c,r,calls}=harness();
  await h.anTown();c.F={};await h.anMoon();c.F=null;c.PROF.yhLoading=1;await h.anLake();c.PROF.yhLoading=0;
  assert.deepEqual(calls,[]);
  let resolve;
  c.MZ_YHGO=()=>new Promise(done=>{resolve=done});
  const p=h.anLake();assert.equal(await h.anMoon(),false);resolve(false);assert.equal(await p,false);
  assert.ok(await h.anMoon());assert.equal(r.k,'moon');await h.anMoon();assert.deepEqual(calls,['moon']);
  r.goTo=async()=>false;assert.equal(await h.anLake(),false);assert.equal(r.k,'moon');
});
test('主委試玩收照、好感與虛擬購買都不讀寫真實任務或造型',()=>{
  const {h,c,a,d,me,hear,click}=harness(),before=JSON.stringify([d,me,c.bag]);
  h.anTest();h.anStart('borrow');h.anSimCard('6');
  assert.equal(c.sheetKind,'lmTalk');assert.equal(a.asked(6),false);assert.equal(hear(),3);
  assert.ok(a.asked(6));assert.equal(c.sheetKind,'lfNpcBorrow');
  click('選這件');click('試交，不扣物品');assert.equal(a.state().photos,0);hear();
  assert.equal(a.state().photos,1<<6);assert.equal(JSON.stringify([d,me,c.bag]),before);
  h.anFlip('6:1');h.anReplay('6');assert.equal(hear(),a.cards[6][4].split('\n').length);
  h.anComment('6');assert.equal(hear(),1);assert.equal(a.state().photos,1<<6);
  h.anTest();h.anStart('style');h.anBuy('64');h.anBuy('64');
  assert.equal(a.demo().coins,494000);assert.deepEqual([...a.demo().own],[64]);assert.equal(c.bag.coins,5);
  c.closeSheet();h.anTest();h.anRank('60');assert.equal(a.friend().a,60);h.anDemoDay();h.anStop();
  assert.equal(a.active(),false);assert.equal(a.state(),d.annie);assert.equal(JSON.stringify([d,me,c.bag]),before);
});
test('各段入口分開建立，不會遺留前一段的進度',()=>{
  const {h,a,c}=harness();
  for(const [key,n] of [['hello',0],['four',4],['eight',8],['last',12],['end',13],['comb',13],['road',13]]){
    h.anTest();h.anStart(key);assert.equal(a.state().photos,(1<<n)-1);
    if(key==='road')assert.equal(a.state().road,2);
    h.anStop();assert.equal(a.state().photos,27)
  }
});


test('初見對話一次一句，完成邀約後仍須由玩家選擇接取',()=>{
  const {h,c,a,d,hear}=harness(),before=JSON.stringify(d);
  h.anTest();h.anStart('hello');
  assert.equal(c.sheetKind,'lmTalk');assert.equal(a.state().s,0);
  assert.equal(hear(1),1);assert.equal(c.sheetKind,'lmTalk');
  c.closeSheet();assert.equal(a.state().s,0);
  h.anTest();h.anResume();assert.ok(hear()>1);
  assert.equal(c.sheetKind,'qAsk');assert.equal(a.state().s,0);
  h.anAccept();assert.equal(a.state().s,1);assert.equal(a.state().photos,0);
  h.anStop();assert.equal(JSON.stringify(d),before);
});
test('13 位借照對象要各自問過才顯示條件，已有材料也不會提前洩漏線索',()=>{
  const {h,c,a,d,hear}=harness(),before=JSON.stringify(d);
  const goods=/山松果|湖岸漂木|乾芒草束|香菇雞湯|番茄炒蛋|鹹粥|小洞天湖石|睡醒的蓮蓬|半截晚風笛|蜂蜜罐|糖一份|鯉魚|吳郭魚|鯽魚|舊報紙|泛黃的老照片|可交|可替代|一般裂縫/;
  function hidden(i){
    assert.equal(a.asked(i),false);assert.equal(a.has(i),false);assert.equal(a.need(i),'');
    assert.ok(!c.text.includes(a.cards[i][3].replace(/。$/,'')),'先洩漏了 '+a.cards[i][0]+' 的借照條件');
    assert.doesNotMatch(c.text,goods);
  }
  for(let i=0;i<13;i++){
    h.anTest();h.anStart('borrow');h.anAlbum();hidden(i);
    h.anPhoto(String(i));assert.equal(c.sheetKind,'lfNpcAnPhoto');hidden(i);
    h.anFlip(i+':1');h.anReplay(String(i));h.anComment(String(i));hidden(i);
    assert.equal(c.sheetKind,'lfNpcAnPhoto');assert.doesNotMatch(c.text,/anReplay|<video/);
    h.anTest();h.anSimCard(String(i));
    assert.equal(c.sheetKind,'lmTalk');assert.equal(a.asked(i),false);
    assert.ok(hear()>0);assert.ok(a.asked(i));assert.ok(a.has(i));
    assert.equal(a.state().asked,1<<i);
    const req=a.cards[i][3].replace(/。$/,'');
    assert.ok(a.need(i).includes(req));
    h.anAlbum();assert.ok(c.text.includes(req),'問過後相簿沒有 '+a.cards[i][0]+' 的條件');
    h.anPhoto(String(i));assert.ok(c.text.includes(req),'問過後單張沒有 '+a.cards[i][0]+' 的條件');
    if([1,3,5,6,9,11].includes(i))assert.match(c.text,/可交/);
    const other=(i+1)%13;
    h.anPhoto(String(other));hidden(other);
    assert.equal(a.state().photos,0);
  }
  h.anStop();assert.equal(JSON.stringify(d),before);
});

test('一般玩家先有六組材料，詢問一人後只有該人出現可交選項',()=>{
  const {h,c,d,a,hear}=harness(false);
  d.annie={s:1,photos:0};
  const material=JSON.stringify([d.gi,d.ing,d.inv]);let writes=0;
  c.save=()=>{writes++};
  h.anAlbum();assert.doesNotMatch(c.text,/可交|蜂蜜罐|山松果|一般裂縫/);
  c.annieNpc=()=>({x:10,z:20});
  for(const i of [1,3,5,6,9,11]){
    h.anPhoto(String(i));assert.equal(c.sheetKind,'lfNpcAnPhoto');
    assert.doesNotMatch(c.text,/可交|蜂蜜罐|山松果|一般裂縫/);
    a.borrow(i);assert.equal(hear(2),2);assert.equal(a.asked(i),false);
    assert.equal(hear(),1);h.anAlbum();
    assert.equal((c.text.match(/可交/g)||[]).length,writes);
    h.anPhoto(String(i));assert.match(c.text,/可交/);
  }
  assert.equal(writes,6);assert.equal(d.annie.photos,0);
  assert.equal(JSON.stringify([d.gi,d.ing,d.inv]),material);
});
