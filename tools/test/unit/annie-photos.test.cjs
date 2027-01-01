// node tools/test/unit/annie-photos.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=file=>fs.readFileSync(path.join(root,file),'utf8'),html=read('index.html');
function section(a,b){
  const i=html.indexOf(a),j=html.indexOf(b,i);
  assert.ok(i>=0&&j>i,'找不到 '+a);
  return html.slice(i,j);
}
const src=[
 section('const GI=()=>','const EN_SHOP='),
 section('const FISH=[\n ["tilapia"','const RW={1:10'),
 section('const INGD=()=>','const needName=n=>'),
 section('const DIGS=[ /* id, name','// 老王的五件'),
 section('function hillReserve58(', 'function lakePrice('),
 section('function digPrize(o)','const RM_last='),
 section('function lmTalk(','/* the mushroom: just like the forest'),
 section('function anSpeak(','function anSpeaking('),
 section('const annieSubjects=', '/* 戀與深淵 · 借照結束 */'),
 section('function npcSheet(n,line){','function stpPangBox('),
 'function shop(k,open,K){'+section('ivOpen(k,open); const go=()=>','const S=KS[k]; const full=')+'go();}'
].join('\n');
const ids=['k_photo_0','xiang','k_beauty_0','kai','k_book_0','k_soon:收藏家小屋_0','k_drink_1','k_bfast_0','k_herb_0','wang','k_tackle_0','tu','pang'];
const cards=JSON.parse(html.match(/\bannieCards\s*=\s*(\[\s*\[\s*"阿光"[\s\S]*?\]\s*\])\s*[,;]/)[1]);
const noop=()=>{};
function stage(testing=false){
  const d={annie:{s:1,photos:0},inv:[],gi:{},ing:{},cg:0},mock={s:1,photos:0};
  const spoken=[],snaps=[],shown=[],events=[],state=()=>testing?mock:d.annie;
  const c={console,MZ_YUNHU_ON:1,me:{sp:testing,name:'玩家'},LF:()=>d,IV:{},HANDLERS:{},GOSSIP:{},L:{},sheetBody:{},sheetKind:null,
    LM:{},anScene:null,
    annieState:state,annieCards:cards,annieTesting:()=>testing,annieSave:()=>snaps.push(JSON.stringify(state())),
    anniePhoto:(i,fresh)=>{
      assert.equal(fresh,true);
      assert.ok(JSON.parse(snaps.at(-1)).photos&(1<<i),'存檔後才開相簿');
      shown.push(i);c.openSheet('album','',api.back(i));
    },
    annieRoadTalk:()=>events.push('road'),erAt:()=>null,erSheet:(e,run)=>{events.push('errand');run()},
    ivOpen:k=>{c.IV={k,scene:{}}},openSheet:(kind,title,s)=>{
      c.screen=s;c.sheetKind=kind;
      if(kind==='lmTalk')spoken.push([title==='你'?'玩家':title,s.match(/<p[^>]*>([^<]*)<\/p>/)[1]]);
    },
    closeSheet:()=>{c.sheetKind=null;c.screen=''},esc:String,toast:noop,fishIcon:id=>id,MZIMG:p=>p,
    NR:()=>({a:0}),tier:()=>0,hearts:()=>'',stpPangBox:()=>'stamp',wangOffer57:()=>'old-rod',
    WINTER:{on:false},Hill59:{base:''},SHOVEL:()=>({u:9}),save:noop,profSave:noop,statInc:noop,digPop:noop};
  c.window=c;
  for(const file of ['v35/moon67/dig/items.js','three-maps/lakewild/data.js'])vm.runInNewContext(read(file),c);
  const api=vm.runInNewContext(src+'\n;({back:annieBackToShop,shop,npcSheet,digReward,has:annieHas,need:annieNeed,choices:annieChoices,asked:anAsked,collect:annieCollect})',c);
  function button(text,n=0){
    const matches=[...c.screen.matchAll(/data-act="(\w+)" data-v="([^"]*)">([^<]*)<\/button>/g)];
    const b=matches.filter(m=>m[3].includes(text))[n];
    assert.ok(b,text+' 不在 '+c.screen);
    return ()=>c.HANDLERS[b[1]](b[2]);
  }
  const click=(...a)=>button(...a)();
  const talk=i=>api.npcSheet({id:ids[i],n:cards[i][0]},'你好');
  const begin=i=>{talk(i);click('借張照片')};
  function hear(limit=30){
    let n=0;while(c.sheetKind==='lmTalk'&&n<limit){n++;c.HANDLERS.lmNext()}
    return n;
  }
  const ask=i=>{begin(i);hear()};
  const shop=k=>api.shop(k,()=>events.push(k),{});
  return {d,c,state,shown,spoken,events,button,click,talk,ask,hear,begin,...api,visit:shop};
}
test('13 位都能從原對話借照，未接、已收不重複顯示，聊天的七位免交物品',()=>{
  const {d,c,talk,ask,click,shown,spoken,hear,asked}=stage();
  c.MZ_YUNHU_ON=0;talk(0);assert.doesNotMatch(c.screen,/借張照片/);c.MZ_YUNHU_ON=1;
  d.annie.s=0;talk(0);assert.doesNotMatch(c.screen,/借張照片/);d.annie.s=1;
  for(let i=0;i<ids.length;i++){
    talk(i);assert.match(c.screen,/借張照片/);assert.match(c.screen,/聊聊天/);assert.match(c.screen,/送禮物/);
    if(i===9)assert.match(c.screen,/old-rod/);
    if(i===12)assert.match(c.screen,/stamp/);
  }
  const chats=[12,10,0,8,2,4,7];
  for(const i of chats){
    const split={0:3,2:3,4:5,7:2,8:1,10:1,12:5}[i],pages=cards[i][4].split('\n').map(v=>v.replace(/^你｜/,'玩家｜'));
    spoken.length=0;ask(i);assert.ok(asked(i));assert.equal(spoken.length,split);
    if(/^(玩家|你)｜/.test(pages[split]||'')){
      const line=pages.splice(split,1)[0].split('｜')[1];
      assert.ok(c.screen.includes(line),'用選項替代重複的玩家回話');
    }
    click('');
    if(i===12){assert.match(c.screen,/小胖親手蓋章/);click('收下照片')}
    hear();assert.deepEqual(spoken.map(l=>l.join('｜')),pages);
    talk(i);assert.doesNotMatch(c.screen,/借張照片/);
  }
  assert.deepEqual(shown,chats);assert.deepEqual(d.gi,{});assert.equal(d.stp,undefined);
});
test('交件只扣確認選取的一份，重選、取消、連點不扣第二次',()=>{
  const {d,ask,click,c,button,shown,has,need,hear}=stage();
  for(const i of [1,3,5,6,9,11]){
    assert.ok(!has(i));ask(i);assert.doesNotMatch(c.screen,/選這|模擬交件/);
  }
  for(const id of ['hill27','hill24','hill29','yh_dig_20','yh_dig_24','yh_dig_25','photo','paper','honey'])d.gi['dig:'+id]=2;
  Object.assign(d.gi,{'ck:4':2,'ck:6':2,'ck:9':2});d.cg=2;d.ing.sugar=5;
  assert.match(need(3),/香菇雞湯/);
  for(const [i,n,id] of [[1,1,'dig:hill24'],[3,3,'cg'],[5,2,'dig:yh_dig_25'],[6,1,'sugar'],[11,0,'dig:paper']]){
    assert.ok(has(i));ask(i);
    const before=JSON.stringify(d);
    click('選這件');click('重選');click('選這件',n);
    const stale=button('交給');
    click('下次再聊');stale();assert.equal(JSON.stringify(d),before);
    ask(i);click('選這件',n);stale();assert.equal(JSON.stringify(d),before);
    const confirm=button('交給');confirm();confirm();
    assert.equal(c.sheetKind,'lmTalk');assert.equal(JSON.stringify(d),before);
    assert.equal(hear(),cards[i][4].split('\n').length-3);confirm();
    const after=JSON.parse(before);
    (id==='cg'?after:id==='sugar'?after.ing:after.gi)[id]--;
    after.annie.photos|=1<<i;delete after.annie.search[i];
    assert.deepEqual(JSON.parse(JSON.stringify(d)),after);
  }
  assert.deepEqual(shown,[1,3,5,6,11]);
});
test('老王只收選定的漁獲，背包變動要重選，保留其他尺寸及魚種',()=>{
  const {d,c,ask,click,shown,hear}=stage();
  d.inv=[['carp',65],['carp',32],['crucian',21],['tilapia',25],['koi',33]];
  ask(9);assert.match(c.screen,/鯉魚 32 公分/);assert.doesNotMatch(c.screen,/錦鯉/);
  click('選這尾',2);assert.match(c.screen,/鯉魚 32 公分/);
  d.inv[1][1]=33;click('交給');hear();assert.deepEqual(shown,[]);assert.equal(d.inv.length,5);
  click('選這尾',2);click('交給');hear();
  assert.deepEqual(d.inv,[['carp',65],['crucian',21],['tilapia',25],['koi',33]]);assert.deepEqual(shown,[9]);
});
test('分區三個一般裂縫後可交拾遺，活動洞、餌、茶具、待鑑品、老王釣具均排除',()=>{
  const {d,ask,has,digReward,choices,click,hear}=stage();
  const dig=(force,area={})=>digReward({...area,force});
  const lake={lake:true},hill={hill57:true};
  dig('yh_dig_21',lake);
  for(const i of [1,5,11])ask(i);
  dig('claw',{ev:17});assert.equal(d.annie.search[11],0);
  for(const id of ['yh_dig_01','yh_dig_08','yh_dig_12'])dig(id,lake);
  assert.equal(d.annie.search[5],3);assert.ok(!has(5));assert.equal(d.annie.search[11],0);
  dig('yh_dig_27',lake);assert.deepEqual(Array.from(choices(5),v=>v.id),['dig:yh_dig_27']);
  for(const id of ['hill0','hill12','hill13'])dig(id,hill);
  assert.ok(!has(1));dig('hill26',hill);assert.ok(has(1));
  dig('sock');dig('sock');assert.ok(!has(11));dig('sock');assert.ok(has(11));
  for(const i of [1,5,11]){ask(i);click('選這件');click('交給');hear()}
  assert.equal(d.gi['dig:yh_dig_08'],1);assert.equal(d.gi['dig:hill0'],1);assert.equal(d.gi['dig:sock'],2);
  assert.equal(d.dgN,12);
});
test('原店內入口和跑腿可照常使用，收照後可返回，阿光另有街拍選項',()=>{
  for(const k of ['tw:photo','tw:beauty','tw:book','tw:soon:收藏家小屋','tw:drink','tw:bfast','tw:herb','tw:tackle']){
    const {c,visit,events,button}=stage();
    c.erAt=()=>['from'];visit(k);assert.match(c.screen,/借張照片/);
    const go=button('跑腿');go();go();assert.deepEqual(events,['errand',k]);
  }
  const {c,d,visit,click,events,talk,hear}=stage();
  visit('tw:book');click('借張照片');hear();click('');hear();click('整理書架');
  visit('tw:book');visit('tw:ice');assert.deepEqual(events,['tw:book','tw:book','tw:ice']);
  d.annie.s=2;d.annie.road=1;visit('tw:photo');click('討論街拍');c.IV={};talk(0);click('討論街拍');
  assert.deepEqual(events.slice(-2),['road','road']);
});
test('主委測試只更新副本，試交不扣物品，空背包可模擬',()=>{
  const {d,state,ask,click,hear}=stage(true);
  d.inv=[['carp',40]];d.ing.sugar=3;
  const before=JSON.stringify(d);
  ask(6);click('選這件');click('試交，不扣物品');hear();
  ask(9);click('選這尾');click('試交，不扣物品');hear();
  ask(5);click('模擬交件');hear();
  assert.equal(state().photos,(1<<5)|(1<<6)|(1<<9));assert.equal(JSON.stringify(d),before);
});
test('未問本人不顯示線索，即使有材料也要聽完請求才開放交件及裂縫進度',()=>{
  const {c,d,begin,ask,hear,has,need,choices,asked,collect,digReward,spoken}=stage();
  Object.assign(d.gi,{'dig:hill27':1,'dig:yh_dig_20':1,'dig:photo':1,'ck:4':1,'dig:honey':1});
  d.inv.push(['carp',40]);
  const before=JSON.stringify(d);
  for(let i=0;i<13;i++){
    assert.equal(asked(i),false);assert.equal(need(i),'');assert.equal(has(i),false);assert.equal(choices(i).length,0);
    collect(i,i===3?{id:'ck:4'}:{chat:true});
  }
  assert.equal(JSON.stringify(d),before);
  for(const i of [1,3,5,6,9,11]){
    spoken.length=0;begin(i);
    assert.equal(c.sheetKind,'lmTalk');assert.equal(hear(2),2);
    assert.equal(c.sheetKind,'lmTalk');assert.equal(spoken.length,3);assert.equal(asked(i),false);
    assert.equal(need(i),'');assert.equal(choices(i).length,0);
    c.closeSheet();assert.equal(asked(i),false);
    if(i===1){digReward({hill57:true,force:'hill26'});assert.equal(d.annie.search,undefined)}
    spoken.length=0;ask(i);
    assert.deepEqual(spoken.map(l=>l.join('｜')),cards[i][4].split('\n').slice(0,3).map(v=>v.replace(/^你｜/,'玩家｜')));
    assert.equal(c.sheetKind,'lfNpcBorrow');assert.equal(asked(i),true);assert.ok(need(i).includes(cards[i][3].replace(/。$/,'')));
    assert.equal(has(i),true);assert.ok(d.annie.asked&(1<<i));
    if([1,5,11].includes(i))assert.equal(d.annie.search[i],0);
  }
  assert.equal(d.annie.photos,0);assert.equal(d.annie.finds,undefined);
});
test('交件尾聲中斷不扣物品，隔天回來可以直接重選，最後一句聽完才入冊',()=>{
  const {d,c,ask,begin,click,hear,shown,spoken}=stage();
  d.gi['ck:4']=2;ask(3);click('選這件');click('交給');hear(1);
  c.closeSheet();assert.equal(d.gi['ck:4'],2);assert.deepEqual(shown,[]);
  d.annie=JSON.parse(JSON.stringify(d.annie));spoken.length=0;begin(3);
  assert.equal(c.sheetKind,'lfNpcBorrow');assert.equal(spoken.length,0);click('再說一次');
  assert.equal(hear(),3);click('選這件');click('交給');
  hear(cards[3][4].split('\n').length-4);assert.equal(d.gi['ck:4'],2);
  assert.equal(hear(),1);assert.deepEqual(shown,[3]);assert.equal(d.gi['ck:4'],1);
});
test('舊存檔保留已問過的零次、三次與替代品，照片不必重借',()=>{
  const {d,c,begin,asked,has,click,hear}=stage();
  Object.assign(d.annie,{photos:1,search:{1:0,5:3,11:2},finds:{5:['yh_dig_27']}});
  d.gi['dig:yh_dig_27']=2;assert.ok(asked(0));assert.ok(asked(1));assert.ok(asked(5));assert.ok(asked(11));
  assert.equal(asked(3),false);assert.ok(has(5));begin(5);assert.equal(c.sheetKind,'lfNpcBorrow');
  assert.equal(d.annie.search[5],3);assert.ok(d.annie.asked&(1<<5));
  click('選這件');click('交給');hear();assert.equal(d.annie.photos,33);
  assert.deepEqual(d.annie.search,{1:0,11:2});assert.equal(d.gi['dig:yh_dig_27'],1);
});
test('店內提前返回、換店或中途關閉，原跑腿保留且舊對話不能扣物',()=>{
  const {d,c,visit,events,hear,click,asked,shown}=stage();
  d.ing.sugar=1;c.erAt=()=>['from'];visit('tw:drink');click('借張照片');hear(1);
  c.closeSheet();c.IV={};assert.equal(asked(6),false);
  visit('tw:drink');click('借張照片');hear();click('選這件');click('跑腿');
  assert.deepEqual(events,['errand','tw:drink']);assert.equal(d.ing.sugar,1);
  visit('tw:drink');click('借張照片');click('選這件');click('交給');
  const stale=c.LM.done;
  c.closeSheet();c.IV={};visit('tw:beauty');stale();
  assert.deepEqual(shown,[]);assert.equal(d.ing.sugar,1);
});
