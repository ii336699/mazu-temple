// node tools/test/unit/yunhu-quest-index.test.cjs [public-dir]
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const town=fs.readFileSync(process.argv[3]||path.join(root,'index.html'),'utf8');
const run=(s,file)=>vm.runInContext(s,ctx,{filename:file});
const esc=town.split('\n').find(s=>s.startsWith('const esc='));
const start=town.indexOf('HANDLERS.yunhuBook=()=>');
const end=town.indexOf('\n}\n',town.indexOf('function lakeRows19(add)',start));
assert.ok(start>0&&end>start);
const code=town.slice(start,end+3);
const sides=JSON.parse(code.match(/const side=(\[[\s\S]*?\]);/)[1]);
const chapters=JSON.parse(code.match(/const chapters=(\[.*\]);/)[1]);
const accountA={main:32,v:5,side:Object.fromEntries(sides.map(([id])=>[id,1]))};
const day=21000;
let store=null,reads=0,closed=0,book=0,warning=0,tab='';
const c={Date:{now:()=>day*864e5-288e5},MZ_YUNHU_ON:1,HANDLERS:{},MZ_LIFEX:{yunhuStory(){++reads;return store}},
  MZ_YH:{on:false,openBook(){book++;return true}},LakeStory:{S:accountA},toast:()=>warning++,closeSheet:()=>closed++,questList:x=>tab=x,bag:{lf:{inv:[]}}};
c.window=c;
const ctx=vm.createContext(c);
run(fs.readFileSync(path.join(root,'three-maps/lakewild/data.js'),'utf8'),'lakewild/data.js');
run(esc+'\n'+code,'town-lake.js');
function rows(st,live=null){
  store=st;
  c.MZ_YH.on=!!live;
  c.LakeStory=live||{S:accountA};
  const before=JSON.stringify([store,c.bag,c.LakeStory]),read=reads;
  const list=[];c.lakeRows19((ic,title,html,group,status)=>list.push({ic,title,html,group,status}));
  assert.equal(JSON.stringify([store,c.bag,c.LakeStory]),before);
  assert.equal(reads,read+(live?0:1));
  assert.equal(list.filter(r=>r.group==='side').length,12);
  assert.equal(list.filter(r=>r.group==='main').length,list.length-12);
  assert.deepEqual(list.slice(-12).map(r=>r.title),sides.map(s=>s[1]));
  assert.ok(list.slice(0,-12).every(r=>r.group==='main'));
  assert.ok(list.every(r=>typeof r.status==='string'&&typeof r.html==='string'&&!r.html.includes('data-act')));
  return {list,main:list.slice(0,-12),active:list.at(-13),side:list.slice(-12)};
}
let page=rows(null);
assert.equal(page.active.status,'未開始');assert.match(page.active.html,/西山月洞門/);
assert.ok(page.side.every(r=>r.status==='未開放'&&!r.html));
const mandatory=Object.fromEntries(sides.slice(0,-1).map(([id])=>[id,1]));
for(let n=0;n<=32;n++){
  const st={v:5,main:n,part:{night:1},side:n>=18?mandatory:{}};
  for(const live of [null,{S:st}]){
    page=rows(st,live);
    assert.equal(page.main.length,n<9?1:n<15?2:n<31?3:4);
    assert.equal(page.main.filter(r=>r.status==='已完成').length,n<9?0:n<15?1:n<31?2:n===31?3:4);
    assert.ok(page.active.html,'missing step '+n);
    if(n<17)assert.ok(page.side.every(r=>r.status==='未開放'&&!r.html));
    if(n<19)assert.doesNotMatch(JSON.stringify(page.list),/爺爺去哪了|青山玉簪/);
    if(n<31)assert.doesNotMatch(JSON.stringify(page.list),/如影隨行|片尾動畫|再看一次/);
    if(n<9)assert.doesNotMatch(JSON.stringify(page.list),/梅蘭菊無竹|虹橋屏風/);
  }
}
assert.equal(rows({main:15}).active.title,'回去找爺爺');
assert.match(rows({main:17,part:{eve:day}}).active.html,/11 件/);
assert.match(rows({main:18,part:{eve:day},side:mandatory}).active.html,/晚安/);
assert.match(rows({main:18,part:{night:1,eve:day},side:{}}).active.html,/11 件/);
let dawn={main:18,part:{night:1},side:mandatory};
assert.match(rows(dawn).active.html,/晚安/);
dawn.part.eve=day;
page=rows(dawn);
assert.match(page.active.html,/明天/);assert.equal(page.side.at(-1).status,'未開放');
dawn.part.eve=day-1;
assert.match(rows(dawn).active.html,/今天/);
page=rows(accountA);assert.ok(page.list.every(r=>r.status==='已完成'));
assert.match(rows({main:17}).side[10].html,/先找老漁翁完成「雲湖三寶/);
assert.match(rows({main:17}).side[11].html,/傳說魚/);
c.bag.lf.inv.push(['lake_longli',121.5]);
page=rows({main:17});
assert.equal(page.side[11].status,'可接取');assert.equal(page.side[9].status,'可接取');
assert.equal(rows({main:17,side:{cl_s10:1}}).side[10].status,'可接取');
page=rows(accountA,{S:{main:17,part:{fly:2}},sideOn:{id:'cl_s11'},antlerOn:()=>true,H:{goalText:'<去渡口>'}});
assert.equal(page.side[10].status,'進行中');assert.equal(page.side[10].html,'&lt;去渡口&gt;');
assert.doesNotMatch(page.active.html,/去渡口/);
assert.equal(rows({main:22,v:4}).active.title,chapters[1][0]);
assert.equal(rows({main:27,v:4}).active.title,chapters[3][0]);
assert.ok(!tab&&!book&&!warning&&!closed);
c.HANDLERS.yunhuBook();assert.equal(tab,'cloudlake');assert.equal(book,0);
c.MZ_YH.on=true;c.HANDLERS.yunhuBook();assert.equal(book,1);assert.equal(closed,1);
c.MZ_YH.openBook=()=>false;c.HANDLERS.yunhuBook();assert.equal(warning,1);assert.equal(closed,1);
c.MZ_YUNHU_ON=0;c.lakeRows19(()=>assert.fail());c.HANDLERS.yunhuBook();assert.equal(warning,1);
console.log('PASS cloudlake 0–32, 12 side tasks, no spoilers, read-only, night, legacy, live vs saved, fish, book gates');

const section=(a,b)=>{const i=town.indexOf(a),j=town.indexOf(b,i);assert(i>=0&&j>i,a);return town.slice(i,j)};
const local={main:18,v:5,part:{},side:mandatory},remote={...local,part:{night:1,eve:day}};
const actor={window:{MZ_LIFEX:{}},SAVE:{},meAv:{},document:{},localStorage:{getItem:()=> 'owner'},
  bag:{lf:{yst:JSON.stringify(remote)}},load:k=>k==='mz.id'?'owner':local};
vm.runInNewContext(section('window.MZ_LIFEX.yunhuStory=', '/* 任務送的家具'),actor);
const read=actor.window.MZ_LIFEX.yunhuStory;
assert.equal(read(true).part.eve,day);assert.equal(read(),local);
const qs={moon_gate40:{s:0}},record={qs,qt:'moon_gate40'};
const gate={id:'moon_gate40',map:'moon',name:'森林北部的震動',steps:[{},{}]};
const marker={hidden:false,textContent:'',dataset:{},setAttribute(k,v){this[k]=v}};
const world={meAv:{pos:{x:60,y:-100}},MZ_YH:{},MZ_REGX:{},qMap:()=>'home',gateQuest40:gate.id,
  QDEF:[gate],LF:()=>record,QS:()=>qs,qData32:()=>record,qOpen:()=>true,annieTesting:()=>false,customizing:false,
  QV:{track:marker},myFly:false,document:{getElementById:()=>null},L:{},HANDLERS:{},MZ_QUEST:{},esc:String,
  openSheet:(k,t,h)=>world.output=h,sheetBody:{},dexRow67:html=>html,window:null};
/* 西山有鬼：這裡當作霧已經散了，任務沒在進行 */
world.GHOST={open:()=>true,tip:()=>'',row(){}};
world.window=world;
vm.runInNewContext([
  section('function questRegion19()', 'function townRows19('),
  section('function storyRows19(', 'function hillRows19('),
  section('function gateHint48(', 'MZ_QUEST.openMoon47='),
  section('function questList(){','/* 🎄 聖誕倒數月曆'),
  section('function qTrack(){','let check59=null;')
].join('\n'),world);
world.townRows19=add=>add('','小鎮測試任務','');
world.hillRows19=()=>{};world.qTrack();assert(marker.hidden);
world.questList('home');
assert.match(world.output,/森林北部的震動.*公尺/);
assert(world.output.indexOf('大任務')<world.output.indexOf(gate.name));
assert(world.output.indexOf(gate.name)<world.output.indexOf('小任務'));
world.questList('moon');assert(!world.output.includes(gate.name));
assert.equal(record.qt,gate.id);assert.equal(qs.moon_gate40.s,0);
world.MZ_YUNHU_ON=1;world.lakeRows19=c.lakeRows19;c.MZ_YUNHU_ON=1;c.MZ_YH.on=false;store=accountA;
world.questList('cloudlake');assert(!world.output.includes(gate.name));
assert.equal((world.output.match(/data-act="qMap19"/g)||[]).length,3);
assert.equal((world.output.match(/<article/g)||[]).length,16);
console.log('PASS map tabs, forest distance in town only, tracker hidden, no automatic map, quest or reward changes');
