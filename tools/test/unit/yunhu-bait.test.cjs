// node tools/test/unit/yunhu-bait.test.cjs [path to public/]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const noop=()=>{};
function stage(){
  const gi={'dig:yh_dig_01':2,'dig:yh_dig_02':1,'dig:yh_dig_03':1,'dig:yh_dig_04':1};
  const lf={gi,bait:[4,0,0,2,2,0,0,0,2,0,17,18,19],fish:{},inv:[]};
  const store=new Map([['mz.id','"alice"']]);
  const save=()=>store.set('mz.bag',JSON.stringify({lf}));
  const lx={LF:()=>lf,GI:()=>gi,giAdd:(k,n)=>{gi[k]+=n;if(!gi[k])delete gi[k]},save,
    L:{},HANDLERS:{},BUG_WHERE:{},WN:{},BUG_BY:{},BUGK:{},BUG_SZ:{},BUGSZ:{},GINFO:{},
    FBY:{},FMODEL:{},BUGDEX:()=>({}),boss:()=>false,bag:()=>({lf}),profSave:noop};
  save();
  const c={console,location:{hostname:'mazu-temple.offline.invalid'},performance:{now:()=>0},
    addEventListener:noop,setInterval:noop,THREE:{Vector3:class{}},
    document:{body:{append:noop},createElement:()=>({firstChild:{append:noop},addEventListener:noop}),getElementById:()=>null},
    localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
    Lake:{ctx:{}},LakeStory:{H:{},S:{got:[]}},LakeHook:{},YUNHU_EMBED:{},MZ_LIFEX:lx};
  c.window=c;
  for(const f of ['data','core','clock','fish']){
    // Expose just the real in-menu eligibility check to the test.
    const src=read('three-maps/lakewild/'+f+'.js').replace('Y.fishDev={','Y.fishDev={blocked,');
    vm.runInNewContext(src,c,{filename:f+'.js'});
  }
  const Y=c.YunhuWild;
  function register(n){for(const f of Y.fish.slice(3,3+n))Y.W.f[f.id]=[1,10,1]}
  return {Y,c,lf,store,register};
}

const targets=[
  ['01','lake_longli',8,'塔',false,.91,3,.025],
  ['02','lake_yunyao',12,'橋',false,.65,4,.008],
  ['03','lake_jiangshan',16,'西',true,.20,8,.005]
];
for(const [id,target,gate,rg,far,tod,ordinary,chance] of targets){
  test(target+'：專屬餌是普通餌的五倍，仍須登錄足夠魚種',()=>{
    const {Y,register}=stage(),key='dig:yh_dig_'+id;
    const lure=Y.lures[key],state={rg,far,R:{js:far}};
    Y.tod=tod;
    const draw=(i,r)=>Y.fishDev.pick(rg,far,i,()=>r,state.R.js)?.id;
    assert.equal(lure.id,target);
    register(gate-1);
    assert.ok(Y.fishDev.blocked(lure,state));
    assert.notEqual(draw(key,0),target);
    register(gate);
    assert.equal(Y.fishDev.blocked(lure,state),'');
    for(const [bait,p] of [[ordinary,chance],[key,chance*5]]){
      assert.equal(draw(bait,p-1e-8),target);
      assert.notEqual(draw(bait,p),target);
    }
    assert.equal(Y.baitN(key),id==='01'?2:1,'試算不扣餌');
  });
}
test('時段、釣點、深度與江山竿限制同時套用在選單和抽魚',()=>{
  const {Y,register}=stage();register(16);
  for(const [id,tod,rg,far,js] of [
    ['01',.2,'塔',false,false],['01',.91,'橋',false,false],
    ['02',.2,'橋',false,false],['02',.65,'塔',false,false],
    ['03',.2,'西',false,true],['03',.2,'西',true,false]
  ]){
    Y.tod=tod;
    const a=Y.lures['dig:yh_dig_'+id];
    assert.ok(Y.fishDev.blocked(a,{rg,far,R:{js}}));
    assert.notEqual(Y.fishDev.pick(rg,far,a.key,()=>0,js)?.id,a.id);
  }
  assert.equal(Y.fishDev.pick('塔',false,'dig:yh_dig_04',()=>0,true),null,'蟲餌不屬於魚餌');
});
test('嵌入小鎮時從挖掘物扣一份，空袋和不同玩家不可扣，不占用海釣餌格',()=>{
  const {Y,lf,store}=stage(),key='dig:yh_dig_01',old=lf.bait.slice();
  assert.equal(Y.baitUse(key),true);
  assert.equal(JSON.parse(store.get('mz.bag')).lf.gi[key],1);
  store.set('mz.id','"bob"');
  assert.equal(Y.baitUse(key),false);
  store.set('mz.id','"alice"');
  assert.equal(Y.baitUse(key),true);
  assert.equal(Y.baitUse(key),false);
  assert.equal(Y.baitN(key),0);
  assert.equal(Y.baitUse(10),false);
  assert.deepEqual(lf.bait,old);
  assert.equal(lf.gi['dig:yh_dig_04'],1);
});
test('獨立模式待扣數量不可重用，回鎮收兩次只扣一次',()=>{
  const {Y,lf,c}=stage(),key='dig:yh_dig_02',old=lf.bait.slice();
  delete c.YUNHU_EMBED;
  assert.equal(Y.baitUse(key),true);
  assert.equal(Y.baitUse(key),false);
  assert.equal(lf.gi[key],1);
  assert.equal(Y.W.q.bait[key],1);
  vm.runInNewContext(read('wild/lake.js'),c);
  c.MZ_YUNHU.receive();c.MZ_YUNHU.receive();
  assert.equal(Y.baitN(key),0);
  assert.equal(lf.gi[key],undefined);
  assert.deepEqual(lf.bait,old);
  assert.equal(Y.W.q.bait[key],undefined);
});
