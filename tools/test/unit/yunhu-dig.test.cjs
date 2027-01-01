// node tools/test/unit/yunhu-dig.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=file=>fs.readFileSync(path.join(root,file),'utf8'),html=read('index.html');
function section(a,b){
  const i=html.indexOf(a),j=html.indexOf(b,i);
  assert.ok(i>-1&&j>i,'找不到 '+a);
  return html.slice(i,j);
}
const src=section('const DIGS=[ /* id, name','// 老王的五件')+
 section('const DIG_DAY=','/* ===== 🎉 活動')+section('function evDigDrops()','/* 主委：活動控制台')+
 section('function hillReserve58(', 'L.digSpawn=');
const T0=require(path.join(root,'lib/three128a.js'));
const T={...T0,TextureLoader:class{load(){return new T.Texture()}}};
const noop=()=>{};
function stage(){
  const draws=[],timers=[],state={energy:10,inv:{},stats:[],sh:{u:5},dgD:21,dgN:2};
  const document={getElementById:()=>null,createElement:()=>({style:{},classList:{add:noop},remove:noop}),body:{appendChild:c=>draws.push(c)}};
  const scene=new T.Scene(),meAv={root:new T.Group(),pos:new T.Vector2(6005,50),target:new T.Vector2()};
  const MZ_YH={on:true,id:'cloudlake',ox:6000,walk:(x,z)=>x>5800,ground:(x,z)=>x>5800?4:NaN};
  const c={console,T,scene,document,meAv,MZ_YH,MZ_REGX:{k:'cloudlake'},YUNHU_EMBED:{},L:{},UI_FONT:'sans-serif',
    Math:Object.create(Math),me:{},ISL:{},TOWNX:{on:true},busy:()=>false,F:null,EVT:{drops:[]},WINTER:{on:false},
    save:noop,profSave:noop,toast:noop,bugPuff:noop,rodDispose:noop,tone:noop,navigator:{},
    FXTX:()=>new T.Texture(),cvs0:()=>({}),today:()=>21,LF:()=>state,enHas:n=>state.energy>=n,enPay:n=>(state.energy-=n,true),
    giAdd:(id,n)=>state.inv[id]=(state.inv[id]||0)+n,statInc:key=>state.stats.push(key),HillDig57:{all:[],parts:[],lures:[]},
    GINFO:{},MZIMG:p=>p,GI:()=>state.inv,HANDLERS:{lfBugCol:noop},bag:{coins:0},giIc:()=>'',
    field39:()=>({active:()=>true}),bugWalk:x=>x<5000,bugGround:()=>2,setTimeout:(fn,t)=>timers.push([fn,t])};
  c.window=c;c.Math.random=()=>.24;
  vm.runInNewContext(read('three-maps/lakewild/data.js'),c);
  Object.assign(c.YunhuWild,{parts:[],free:()=>true,water:()=>null,W:{q:{d:[],sh:0}}});
  const {DG,tick,start,by,prize,sellRows,available}=vm.runInNewContext(src+'\n;({DG,tick:digTick,start:digStart,by:DIG_BY,prize:digPrize,sellRows:digSellRows,available:lakeAvailable})',c);
  function approach(){
    tick(.01);const o=DG.list[0];assert.ok(o,'雲湖進場應立即生成小鎮裂縫');
    meAv.pos.set(o.x,o.z-1);tick(.01);assert.equal(DG.chip.hidden,false);return o;
  }
  return {c,DG,tick,start,state,draws,timers,approach,by,prize,sellRows,available};
}
test('雲湖使用小鎮的時鐘、世界座標及裂縫，水邊、陡坡和不可通行的地面不生洞',()=>{
  const {c,DG,tick}=stage();
  tick(.01);assert.equal(DG.area57,'cloudlake');assert.equal(DG.list.length,1);assert.equal(DG.t,6);
  const o=DG.list[0];assert.ok(o.lake);assert.equal(o.gy,4);assert.ok(o.x>6000&&o.z>0);
  assert.equal(o.m.parent,c.scene);assert.equal(o.gl.parent,c.scene);
  for(const setup of [c=>c.YunhuWild.water=x=>x<100?.5:null,c=>c.MZ_YH.ground=x=>x,c=>c.MZ_YH.digSoil=()=>false,c=>c.MZ_YH.walk=()=>false]){
    const s=stage();setup(s.c);s.tick(21);assert.equal(s.DG.list.length,0);
  }
});
test('連點只挖一次，三鏟後體力、鏟次、每日次數、背包及雲湖圖鑑各自只結算一次',()=>{
  const {c,DG,tick,state,approach,draws,timers}=stage(),o=approach();
  o.force='yh_dig_18';DG.chip.onclick();DG.chip.onclick();tick(1.12);
  assert.equal(DG.act.hits,2);assert.equal(state.energy,10);assert.equal(state.inv['dig:yh_dig_18'],undefined);
  tick(.55);assert.equal(state.energy,7);assert.equal(DG.act,null);assert.equal(state.sh.u,4);assert.equal(state.dgN,3);
  assert.equal(state.inv['dig:yh_dig_18'],1);assert.deepEqual(state.stats,['digN']);assert.equal(state.yd.yh_dig_18[0],1);
  assert.deepEqual(c.YunhuWild.W.q,{d:[],sh:0});assert.equal(DG.list.length,0);assert.equal(o.m.parent,null);
  timers.find(([,t])=>t===900)[0]();assert.match(draws.at(-1).innerHTML,/赤玉錦鯉珮/);
  tick(1.2);assert.equal(DG.pop,null);
});
test('雲湖一般裂縫限定雲湖獎池，即使傳入小鎮物品代碼也不會挖出',()=>{
  const {DG,tick,state,approach}=stage();
  approach().force='sock';DG.chip.onclick();tick(1.67);
  assert.equal(state.inv['dig:yh_dig_11'],1);assert.equal(state.inv['dig:sock'],undefined);assert.equal(state.yd?.sock,undefined);
});
test('對話、地圖、釣魚、離開範圍、缺鏟、缺體力與用完次數皆不可挖',()=>{
  for(const block of [s=>s.c.MZ_YHBUSY=true,s=>s.c.MZ_YHTALK=true,s=>s.c.YunhuWild.free=()=>false,
    s=>s.c.YunhuWild.fishing=()=>true,s=>s.c.document.getElementById=()=>({}),s=>s.c.meAv.pos.x+=5,
    s=>s.state.sh.u=0,s=>s.state.energy=2,s=>s.state.dgN=15]){
    const s=stage();s.approach();block(s);const before=s.state.energy;s.start();
    assert.equal(s.DG.act,null);assert.equal(s.state.energy,before);
  }
});
test('離開雲湖清除裂縫、工具與按鈕，切入小鎮、丘陵仍按原地形生成',()=>{
  const {c,DG,tick,start,approach}=stage(),o=approach();start();tick(.2);
  const sv=DG.act.sv;c.MZ_YH.id='shuge';tick(.02);
  assert.equal(DG.act,null);assert.equal(sv.parent,null);assert.equal(DG.list.length,0);
  assert.equal(o.gl.parent,null);assert.equal(DG.chip.hidden,true);
  c.MZ_YH.on=false;c.MZ_REGX.k=null;c.meAv.pos.set(0,-100);tick(21);
  assert.equal(DG.area57,'town');assert.equal(DG.list[0].gy,2);assert.ok(!DG.list[0].lake);
  c.MZ_REGX.k='moon';c.meAv.pos.set(3000,80);tick(.1);
  assert.equal(DG.area57,'moon');assert.ok(DG.list[0].hill57);
});
test('雲湖保留村民提示，沒有第二個裂縫按鈕或獨立計數流程',()=>{
  const {c}=stage();
  vm.runInNewContext(read('three-maps/lakewild/dig.js'),c);
  assert.equal(c.YunhuWild.parts.length,0);assert.match(c.YunhuWild.news('行腳僧').join(''),/裂縫/);
});
test('湖邊找不到平地時三秒後重試，找到後回到雲湖補洞排程',()=>{
  const {c,DG,tick}=stage();
  c.YunhuWild.water=()=>.5;tick(20.01);
  assert.equal(DG.list.length,0);assert.equal(DG.t,3);
  c.YunhuWild.water=()=>null;tick(2.9);assert.equal(DG.list.length,0);
  tick(.11);assert.equal(DG.list.length,1);assert.equal(DG.t,6);
});
test('活動地洞的固定座標不合法時只試一次，合法位置依舊能挖',()=>{
  const {c,DG,tick}=stage();
  tick(0);
  c.EVT.drops=[{id:'lake',k:'dig',until:Date.now()+120000,x:6005,z:50}];
  let calls=0;c.MZ_YH.walk=()=>{calls++;return false};tick(.01);
  assert.equal(calls,1);assert.equal(DG.list.filter(o=>o.ev).length,0);
  c.MZ_YH.walk=()=>true;tick(.01);assert.equal(DG.list.filter(o=>o.ev).length,1);
  assert.equal(DG.list.find(o=>o.ev).ev,'lake');assert.equal(DG.chip.hidden,false);
});
test('獎勵入袋後換地圖，延遲卡片不跳到下一張地圖',()=>{
  const {c,DG,tick,approach,draws,state,timers}=stage();
  approach().force='yh_dig_18';DG.chip.onclick();tick(1.67);
  c.MZ_YH.id='shuge';tick(.02);
  timers.find(([,t])=>t===900)[0]();assert.equal(draws.some(d=>d.className==='bug-card'),false);
  assert.equal(state.inv['dig:yh_dig_18'],1);assert.equal(DG.pop,null);
});
test('附近可挖時優先從鏡頭前方選點，裂縫順著雲湖的緩坡貼地',()=>{
  const {c,DG,tick}=stage();
  c.camera=new T.PerspectiveCamera(55,1,.15,100);
  c.MZ_YH.ground=(x,z)=>4+.52*(x-6005)+.08*(z-50);
  tick(20.1);
  const o=DG.list[0];
  assert.ok(o&&o.z<50&&Math.abs(o.x-6005)<2);
  assert.ok(Math.hypot(o.x-6005,o.z-50)<11);
  const points=o.m.geometry.getAttribute('position');
  assert.ok(points.count>4);
  for(let i=0;i<points.count;i++){
    const h=c.MZ_YH.ground(o.x+points.getX(i),o.z+points.getZ(i));
    assert.ok(Math.abs(o.m.position.y+points.getY(i)-h-.04)<.00001);
  }
  assert.equal(DG.t,6);
});
test('雲湖附近只有水面、斷層或斜向陡坡時不放裂縫',()=>{
  for(const ground of [(x,z)=>x*.5+z*.5,(x,z)=>Math.floor(x*2)]){
    const {c,DG,tick}=stage();
    c.MZ_YH.ground=ground;tick(20.1);
    assert.equal(DG.list.length,0);assert.equal(DG.t,3);
  }
});
test('同一片岸草只在地洞出現時壓低，重疊時等兩洞移除才完全恢復',()=>{
  const src=read('three-maps/cloudlake.js');
  const foot=new T.InstancedBufferAttribute(new Float32Array([2,1,3,1, 5,1,3,1]),4);
  const land=new T.InstancedBufferAttribute(new Float32Array([0,0,1,1, 0,0,1,1]),4);
  const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
  const {digMeadow,partGrass}=vm.runInNewContext(src.slice(src.indexOf('const digMeadow='),src.indexOf('// Ink meadow.'))+';({digMeadow,partGrass})',{smooth});
  const cover=new Map(),scene=new T.Scene(),a=new T.Mesh(),b=new T.Mesh();
  scene.add(a,b);digMeadow.push({X:0,Z:0,foot,land,cover});
  partGrass(2,3,a);partGrass(2.3,3,b);
  assert.equal(land.getZ(0),0);assert.equal(land.getZ(1),1);
  scene.remove(b);assert.equal(land.getZ(0),0);
  scene.remove(a);assert.equal(land.getZ(0),1);assert.equal(cover.size,0);
});
test('雲湖六秒補第二洞，之後每 30–50 秒補到五洞，熱門時段沿用 10–20 秒七洞',()=>{
  const {DG,tick,c}=stage();
  tick(.01);tick(5.95);assert.equal(DG.list.length,1);
  tick(.06);assert.equal(DG.list.length,2);
  for(let n=3;n<=6;n++){
    assert.ok(DG.t>=30&&DG.t<=50);tick(DG.t+.01);assert.equal(DG.list.length,Math.min(n,5));
  }
  c.EVT.dig=Date.now()+120000;
  for(let n=6;n<=8;n++){
    tick(DG.t+.01);assert.equal(DG.list.length,Math.min(n,7));assert.ok(DG.t>=10&&DG.t<=20);
  }
});
test('四十件雲湖物品都有獨立的圖示、名稱及代碼，皆由小鎮共用流程入袋登錄',()=>{
  for(let no=1;no<=40;no++){
    const {c,DG,tick,state,approach,by}=stage(),id='yh_dig_'+String(no).padStart(2,'0'),key='dig:'+id;
    const q=c.YunhuWild.digBy[id],info=c.GINFO[key];
    assert.equal(by[id][3],'yunhu');assert.equal(info.n,q.n);assert.equal(info.ic,no>30?'/dig/shore/'+id+'.png':'/dig/'+id+'.webp');
    assert.ok(fs.statSync(path.join(root,info.ic)).size>0);
    approach().force=id;DG.chip.onclick();tick(1.67);
    assert.deepEqual(state.inv,{[key]:1});assert.equal(state.yd[id][0],1);
  }
});
test('萬格掉落表與區域加權，只調整最後二十三件拾遺，洞口用雲湖本地座標',()=>{
  const {c,prize}=stage(),Y=c.YunhuWild;
  function count(x,z){
    const totals=Array(40).fill(0);
    for(let i=0;i<10000;i++)totals[Y.digPick(x,z,()=>(i+.5)/10000).no-1]++;
    return totals;
  }
  const base=count(-100,99),cave=count(99,17);
  assert.deepEqual(base,[50,50,50,50,50,50,100,500,600,700,800,300,250,200,150,100,500,143,107,390,257,196,71,680,440,490,174,320,296,286,325,155,210,290,70,110,190,110,160,30]);
  assert.deepEqual(cave.slice(0,17),base.slice(0,17));
  for(const i of [17,22,34])assert.ok(Math.abs(cave[i]-base[i]*4*5500/(5500+3*(143+71+70)))<1);
  c.Math.random=()=>.475;
  assert.equal(prize({lake:true,x:6099,z:17})[0],'yh_dig_18');
  assert.equal(prize({lake:true,x:5900,z:99})[0],'yh_dig_20');
  assert.equal(prize({lake:true,ev:'lake',force:'gkey'})[0],'gkey');
  assert.equal(prize({force:'sock'})[0],'sock');
});
test('茶具每款留第一件，多一件才可變賣，未鑑定物品不收購也不能送人',()=>{
  const {c,state,sellRows,available}=stage();
  for(const q of c.YunhuWild.digs){
    const key='dig:'+q.id,tea=q.no>=7&&q.no<=11,pending=q.no>=12&&q.no<=17;
    state.inv[key]=2;
    const before=c.bag.coins;
    assert.equal(available(key,2),pending?0:tea?1:2);
    assert.equal(available(key,2,true),tea?1:2);
    assert.equal(sellRows(['yunhu'],'d').includes(q.n),!pending);
    c.HANDLERS.digSell('d:'+q.id);c.HANDLERS.digSell('d:'+q.id);
    assert.equal(state.inv[key],pending?2:tea?1:0);
    assert.equal(c.bag.coins-before,pending?0:tea?500:2*q.p);
  }
});
test('小潘看真假：答案看一次就定，真品仿作各照價收購，只收看過的件數',async()=>{
  const {c,state}=stage(),q=c.YunhuWild.digs.filter(q=>q.ap),key=id=>'dig:'+id;
  assert.equal(q.length,6);assert.ok(q.every(a=>a.category==='待鑑藏品'&&a.ap[0]>a.ap[1]*5&&a.ap[2]&&a.ap[3]));
  let opened='';c.openSheet=(k,t,b)=>opened=b;c.chaChing=c.closeSheet=c.ensureAudio=noop;c.giInfo=()=>({ic:''});c.console={...console,warn:noop};
  const id='yh_dig_16',[P,F]=q.find(a=>a.id===id).ap;state.inv[key(id)]=3;
  c.HANDLERS.apSell(id+':1');c.HANDLERS.apSell(id+':0');assert.equal(c.bag.coins,0,'沒看過不能賣');
  c.Math.random=()=>.1;await c.HANDLERS.apSee(id);assert.match(opened,/真品/);assert.deepEqual([...state.yhAp[id]],[1,0,1]);
  c.Math.random=()=>.9;await c.HANDLERS.apSee(id);assert.match(opened,/仿作/);assert.deepEqual([...state.yhAp[id]],[1,1,1]);
  c.HANDLERS.apSell(id+':1');assert.equal(c.bag.coins,P);c.HANDLERS.apSell(id+':1');assert.equal(c.bag.coins,P,'真品只有一件');
  c.HANDLERS.apSell(id+':0');assert.equal(c.bag.coins,P+F);assert.equal(state.inv[key(id)],1);assert.deepEqual([...state.yhAp[id]],[0,0,1]);
  await c.HANDLERS.apSee(id);assert.deepEqual([...state.yhAp[id]],[0,1,1]);await c.HANDLERS.apSee(id);assert.deepEqual([...state.yhAp[id]],[0,1,1],'看過的不能重看');
  c.HANDLERS.apSell(id+':0');assert.equal(state.inv[key(id)],undefined);
});
test('雲湖圖鑑分母三十，舊玉璧另列，不會蓋掉新藏品',()=>{
  const {c,by,state}=stage(),script=read('wild/lake.js'),Y=c.YunhuWild;
  let panel='';
  state.fish={};state.yd={bi:[2,100],yh_dig_18:[1,101]};
  vm.runInNewContext(script.slice(script.indexOf("let tab='f',top=''"),script.indexOf('/* 每次打開圖鑑')),
    {Y,LX:{DIG_BY:by,BUGDEX:()=>({})},LF:c.LF,HANDLERS:c.HANDLERS,
      openSheet:(i,n,body)=>panel=body,RN:Y.RN,star:r=>'★'.repeat(r)});
  c.HANDLERS.yunhuTab('d');assert.match(panel,/1 \/ 40/);
  assert.match(panel,/玉璧 × 2/);assert.match(panel,/赤玉錦鯉珮/);
  assert.equal((panel.match(/data-act="yunhuOne"/g)||[]).length,40);
  c.HANDLERS.yunhuOne('yh_dig_18');assert.match(panel,/580 幣/);
});

test('換圖或中斷動作時不消耗雲湖的體力、鏟次及當日次數',()=>{
 for(const mode of ['zone','walk']){
  const {c,DG,approach,state,tick,start}=stage();
  approach();start();tick(.12);
  if(mode==='zone')c.MZ_YH.id='shuge';else c.meAv.pos.x+=100;
  tick(1.7);
  assert.equal(DG.act,null);assert.equal(state.energy,10);assert.equal(state.sh.u,5);
  assert.equal(state.dgN,2);assert.deepEqual(state.inv,{});
 }
});
test('開挖後切換免費活動，不會只扣鏟次或只扣體力',()=>{
 for(const first of [true,false]){
  const {c,approach,state,tick,start}=stage();let free=first;
  c.MZ_FREEPLAY=()=>free;approach().force='yh_dig_40';start();tick(.22);
  free=!free;tick(1.5);
  assert.equal(state.energy,first?10:7);assert.equal(state.sh.u,first?5:4);
  assert.equal(state.dgN,first?2:3);assert.equal(state.inv['dig:yh_dig_40'],1);
 }
});
test('挖到一半活動洞到期，結算一次且其他普通洞仍然可挖',()=>{
 const {c,tick,DG,start,state}=stage();tick(.05);const normal=DG.list[0];
 c.EVT.drops=[{k:'dig',id:'limited',until:Date.now()+60000,x:6005,z:50}];
 tick(.01);const e=DG.list.find(o=>o.ev);e.force='gkey';start();assert.equal(DG.act.o,e);
 c.EVT.drops=[];tick(.1);assert.equal(DG.list.length,2);tick(1.6);
 assert.equal(state.inv['dig:gkey'],1);assert.equal(DG.list.length,1);assert.equal(DG.list[0],normal);
 vm.runInContext('digRemove({})',vm.createContext(c));
 assert.equal(DG.list.length,1);c.meAv.pos.set(normal.x,normal.z);tick(.02);
 assert.equal(DG.chip.hidden,false);normal.force='yh_dig_38';start();tick(1.7);
 assert.equal(state.inv['dig:yh_dig_38'],1);assert.equal(normal.m.parent,null);
});
test('五個舊洞都在遠方時，先找到可挖的位置，才替換其中一個',()=>{
 const {c,tick,DG}=stage();for(let i=0;i<5;i++)tick(DG.t+.01);
 const old=DG.list.slice();assert.equal(old.length,5);
 const p=c.meAv.pos;p.x+=30;
 for(const o of old){o.x=p.x-27;o.z=p.y+2}
 c.MZ_YH.walk=()=>false;tick(2.1);assert.equal(DG.list.length,5);
 assert.ok(old.every(o=>o.m.parent));c.MZ_YH.walk=()=>true;tick(2.1);
 assert.equal(DG.list.length,5);assert.equal(old.filter(o=>o.m.parent).length,4);
 assert.ok(DG.list.some(o=>Math.hypot(p.x-o.x,p.y-o.z)<15));
});
