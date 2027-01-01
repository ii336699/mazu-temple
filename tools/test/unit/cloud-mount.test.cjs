// ☁️ 雲朵坐騎：只有坐在雲上才能過水，牆、高處、海、地圖邊都不行；雲湖完成只發一次。
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.join(__dirname,'../../../public'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const town=read('index.html'),host=read('three-maps/host.js');
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,a);return s.slice(i,j)};
const plain=x=>JSON.parse(JSON.stringify(x));

// ---- 過水的規則（小鎮）
function world(MAPON){
  const river=(x,z)=>z<-132&&z>-142,g={on:false,Math,Map,Number,RIVER_Y:-.55,MAPON,ISL:{on:false},window:{},WORLD_BOX:{x0:-155,x1:235,z0:-300,z1:160},
    LIFE:{cloudOn:()=>g.on},walkable:(x,z)=>!river(x,z)&&!(x>30&&z<-120),colBlocked:(x,z)=>x>20&&x<22,
    TOWNX:{water:(x,z)=>river(x,z)?{k:'r',y:-.55}:z>90?{k:'o',y:-1}:null,ground:(x,z)=>river(x,z)?-1.9:x>30?6:0}};
  g.window.MZ_MAPX={zone:{ground:g.TOWNX.ground,collides:g.colBlocked}};
  vm.runInNewContext(part(town,'const CLOUDW=new Map()','function cloudRoute(')+';this.out={cloudOver,meWalk,cloudNear}',g);return {g,...g.out};
}
for(const MAPON of [true,false]){
  const {g,meWalk}=world(MAPON);
  assert.equal(meWalk(0,-137),false,'沒坐雲朵不能過河'); g.on=true;
  for(let z=-128;z>=-146;z-=.5) assert.ok(meWalk(0,z),'坐雲朵從岸到岸都能過 '+z);
  assert.equal(meWalk(21,-137),false,'水裡的牆、橋墩照樣擋'); assert.equal(meWalk(32,-143),false,'河邊的高崖上不去');
  assert.equal(meWalk(-154,-137),false,'不能飄出地圖'); g.walkable=()=>false; assert.equal(meWalk(0,95),false,'海不開放');
}
// 其他人（動物、村民、寶藏…）還是用原本的 walkable
assert.ok((town.match(/meWalk/g)||[]).length<=22,'meWalk 只給自己走路用');

// ---- 雲湖湖面
{ const me={pos:{x:5990,y:0}},g={zone:{bounds:[-78,116,-85,88]},EM:{},id:'cloudlake',ox:6000,hypot:Math.hypot,abs:Math.abs,max:Math.max,me:()=>me,ground:(x)=>x-6000<-40?6:x-6000>30?1:-2};
  vm.runInNewContext(part(host,'const LAKE=.48','const open=(x,z)=>')+';this.out={water,float}',g); const {water,float}=g.out;
  assert.equal(water(5990,0),.48); assert.equal(water(6035,0),null); assert.ok(float(5989.7,0,.48)); assert.ok(float(6035,0,.48),'岸邊'); assert.equal(float(5955,0,.48),false,'山壁');
  assert.equal(float(6002,-9,.48),false,'湖心塔'); assert.equal(float(5965,-40,.48),false,'左上角不開放的那一段'); g.id='shuge'; assert.equal(water(5990,0),null); }

// ---- 雲湖完成：只發一次、不會把正在騎的換掉、主委本來就有
{ const d={},log=[],g={LF:()=>d,BK:{on:false},SLD:{on:false},L:{},save:()=>log.push('save'),profSave:()=>log.push('prof'),cloudChip(){},me:{sp:false}};
  vm.runInNewContext(part(town,'L.lakeCloud=()=>{','L.lakeCloudCard=')+part(town,'const mtHave=k=>','function mtSel(').replace('const mtHave','var mtHave')+';this.out={mtHave,mtCur}',g);
  assert.equal(g.out.mtHave('cloud'),false); assert.equal(g.L.lakeCloud(),true); assert.equal(g.L.lakeCloud(),false,'第二次不再發');
  assert.deepEqual(plain(d),{yhFin:1,cloud:1,mt:'cloud'}); assert.deepEqual(log,['save','prof']); assert.equal(g.out.mtCur(),'cloud');
  delete d.cloud; delete d.mt; d.sled=1; assert.equal(g.out.mtCur(),'sled'); g.me.sp=true; assert.equal(g.out.mtHave('cloud'),true); }
{ const m=read('three-maps/lake.js').match(/get finished\(\)\{return (.+?)\},/);assert.ok(m);
  const fin=new Function('S','MAIN','SIDE','return '+m[1]),M=Array(32),Q=Array.from({length:12},(_,i)=>({id:'s'+i})),side=n=>Object.fromEntries(Q.slice(0,n).map(q=>[q.id,1]));
  assert.equal(!!fin({main:32,side:side(11)},M,Q),false,'少一個小任務不算');assert.equal(!!fin({main:31,side:side(12)},M,Q),false,'大任務沒完不算');assert.equal(!!fin({main:32,side:side(12)},M,Q),true); }
assert.ok(host.includes("import('/three-maps/finish.js")&&/export function show/.test(read('three-maps/finish.js')));
console.log('雲朵坐騎 OK：新舊地圖過河、雲湖過湖、牆和高處照擋、完成只發一次');
