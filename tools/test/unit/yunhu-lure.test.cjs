// node tools/test/unit/yunhu-lure.test.cjs [path/to/public]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const src=k=>fs.readFileSync(path.join(root,'three-maps/lakewild',k+'.js'),'utf8');
const [moth,dragon,flutter]=['04','05','06'].map(n=>'dig:yh_dig_'+n);

// Run the real inventory, gates, menu actions and spawn timer. The renderer
// records species instead of creating meshes. Keep all saves in memory.
function world({embedded=true,store=new Map(),n=16}={}){
 const gi={[moth]:2,[dragon]:2,[flutter]:2},lf={gi,net:{t:1,u:4},bait:Array(20).fill(3)};
 const X={x:11,z:-9,elev:1.75,zone:{ground:()=>1.75},walk:()=>true};
 const state={roll:.9,slot:'3',drawn:[],saves:0},els=[];
 function el(){
  const e={dataset:{},classList:{add(){},remove(){}},append(){},setAttribute(){},remove(){},close(){},showModal(){},
   querySelector(){return {}},querySelectorAll(){return [moth,dragon,flutter].map(()=>el())}};
  e.firstChild=e.lastChild=e;els.push(e);return e;
 }
 const math=Object.create(Math);math.random=()=>state.roll;
 const c={Math:math,window:null,navigator:{userAgent:'iPhone'},location:{hostname:'mazu-temple.test'},performance:{now:()=>0},
  document:{querySelector:()=>null,getElementById:()=>null,createElement:el,body:{append(){},classList:{contains:()=>false}}},
  localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
  setTimeout(){},clearTimeout(){},addEventListener(){},THREE:{Vector3:class{},Matrix4:class{},Quaternion:class{}},
  Lake:{ctx:X,state:()=>({zoneId:'cloudlake'})},LakeStory:{S:{got:[],main:1},H:{},MAIN:[{k:'last'}]},LakeHook:{},
  placeMock:b=>{state.drawn.push(b.id);return {m:{position:{}}}}};
 c.window=c;
 if(!store.size){store.set('mz.id','"player"');store.set('mz.bag',JSON.stringify({lf,en:90}))}
 if(embedded){c.YUNHU_EMBED=true;c.MZ_LIFEX={GI:()=>gi,giAdd:(key,v)=>{gi[key]+=v},save:()=>state.saves++}}
 for(const f of ['data','core','bugs'])vm.runInNewContext(src(f).replace('function place(b,x,z){','function place(b,x,z){return placeMock(b);'),c);
 const y=c.YunhuWild;
 y.isOut=b=>!b.t||b.t.includes(state.slot);y.puff=()=>{};
 for(const b of y.bugs.slice(3,3+n))y.W.b[b.id]=[1,0,0];
 const chip=els.find(e=>e.className==='bugBait');
 const select=key=>{
  chip.onclick();
  const d=els.findLast(e=>e.className==='ywLure');
  assert.ok(d,'open bait menu');
  d.onclick({target:{closest:()=>({dataset:{lure:key}})}});
  d.oncancel({preventDefault(){}});
 };
 const tick=(free=true)=>y.parts[0].frame(2.1,free);
 return {y,gi,X,lf,c,state,select,tick,store};
}

test('三種蟲餌只引來對應的傳說蟲，一次手動使用只扣一份',()=>{
 for(const [key,id,slot] of [[moth,'lake_danqing','3'],[dragon,'lake_liuli','1'],[flutter,'lake_junzi','2']]){
  const {select,state,X,y,gi,lf}=world();
  state.slot=slot;
  if(key===flutter){X.x=-14;X.z=55}
  state.roll=5/150-.00001;
  select(key);
  assert.deepEqual(state.drawn,[id]);assert.equal(gi[key],1);assert.equal(state.saves,1);
  assert.equal(y.W.pick.bugLure,undefined);assert.equal(y.W.bugLure[key],undefined);
  assert.deepEqual(lf.bait,Array(20).fill(3));
 }
});

test('登錄、時段、棲地與團圓限制，沒有空位或扣款失敗不扣餌',()=>{
 for(const [key,gate] of [[moth,8],[dragon,12],[flutter,16]]){
  const {state,select,X}=world({n:gate-1});state.slot=key===dragon?'1':'3';
  if(key===flutter){X.x=-14;X.z=55}select(key);assert.equal(state.saves,0);
 }
 const {state,select,X,c,y,gi}=world();
 select(dragon);X.x=-14;X.z=55;select(moth);
 c.LakeStory.S.main=0;select(flutter);
 X.x=11;X.z=-9;X.walk=()=>false;select(moth);X.walk=()=>true;
 const list=y.bugDev.list;list.push({b:{r:4}});select(moth);
 list.length=0;for(let i=0;i<7;i++)list.push({b:{r:1}});
 select(moth);list.length=0;
 y.baitUse=()=>false;select(moth);gi[moth]=0;select(moth);
 assert.equal(state.saves,0);assert.equal(state.drawn.length,0);
});

test('一份最多 30 次，暫停、離開棲地、時段改變、任務、釣魚都不會耗用',()=>{
 const {y,state,select,tick,gi,X}=world();
 state.roll=5/150;select(moth);
 assert.equal(y.W.bugLure[moth],29);
 select(moth);tick();select(moth);tick(false);
 y.fishing=()=>true;tick();y.fishing=()=>false;
 X.x=40;tick();X.x=11;state.slot='1';tick();state.slot='3';
 assert.equal(y.W.bugLure[moth],29);
 for(let i=0;i<28;i++)tick();
 assert.equal(y.W.bugLure[moth],1);
 tick();assert.equal(y.W.bugLure[moth],undefined);tick();
 assert.equal(state.saves,1);assert.equal(gi[moth],1);
 assert.ok(!state.drawn.includes('lake_danqing'));
});

test('獨立雲湖使用待收佇列，重載後沿用剩餘次數，不會重複扣量',()=>{
 const {store,select,y}=world({embedded:false});
 select(moth);
 assert.equal(y.W.q.bait[moth],1);
 const next=world({embedded:false,store});
 assert.equal(next.y.baitN(moth),1);
 assert.equal(next.y.W.bugLure[moth],29);
 next.state.roll=.02;next.tick();
 assert.deepEqual(next.state.drawn,['lake_danqing']);assert.equal(next.y.W.q.bait[moth],1);
 assert.equal(next.y.W.pick.bugLure,undefined);
});
