/* node tests/three-maps/treasures.cjs
   從目前的小鎮程式讀出房間、擺放及取回碼，使用完整 GLB 跑測試。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../public');
const read=p=>fs.readFileSync(path.join(dir,p),'utf8');
const reward=require('../../atelier-v2/yunhu-rewards.cjs');
const {furniture,flute,bind,book}=require('../../public/three-maps/laketreasures.js');
const raw=read('index.html'), html=reward.apply(raw), quest=read('three-maps/lake.js');
assert.equal(reward.apply(html),html);
assert.match(html,/wild\/flutekit.js","three-maps\/lakedizi.js","wild\/flute.js/);
const T=global.THREE=require('../../public/three-maps/three.min.js');
global.window=global.self=global;
global.createImageBitmap=async blob=>{assert.equal(blob.type,'image/jpeg');return {width:1024,height:512}};
require('../../public/three-maps/load.js');
let downloads=0;
T.GLTFLoader.prototype.load=function(url,done,progress,fail){
  const b=fs.readFileSync(path.join(dir,url));downloads++;
  this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',done,fail);
};
function roomFrom(src){
  const between=(a,b)=>{
    const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,a);return src.slice(i,j);
  };
  const line=k=>between(k,'\n');
  const room=[
    between('const FD="bed','/* 舞池球燈 (12/7'),
    between('const DEF={f:0,fa:2','/* a piece won somewhere'),
    between('const SCL=c=>','function furnDraw('),
    line('RM.pack=()=>'),
    between('const FURN0=274','RM.restore=o=>'),
    between('const SNACK_KEYS=','/* 除霧 (chair')
  ].join('\n');
  const bag={items:{},coins:76543,clo:12345,clo2:317},me={look:Array(19).fill(0),name:'小盞'};
  Object.assign(me.look,{1:37,3:43,7:64,9:71,14:5});
  const run=new Function('bag','me','T',`
    const ROOMX={},RM=ROOMX, RW=6,RD=5,RH=2.8;
    const DQ={pack:()=>[],unpack:()=>({})},LIFE={frzPack:()=>({lv:2,it:[[10,50,3,8,1]]})};
    const ACC_IDS=Array.from({length:90},(_,i)=>'acc'+i),accState=()=>({owned:{acc85:1}});
    const Dye55={custom:n=>n>=16},HEADS=Array(5),HAIRS=Array(82);
    ${room}
    return {RM,ST,FCAT,FURN,SCL,place,freeSpot,lookCode,readCode,bag,me};
  `);
  return run(bag,me,T);
}
const r=roomFrom(html),orig=roomFrom(raw);
assert.equal(r.FURN.length,345);
assert.deepEqual(r.FURN.slice(0,338),orig.FURN.slice(0,338));
assert.deepEqual(r.FURN.slice(338),furniture);
assert(r.FCAT.some(([c])=>c==='yunhu'));
const items=[flute,...furniture],story={got:[],side:{}};
for(const c of items){
  assert(quest.includes("'"+c.n+"'")&&quest.includes(c.quest));
  assert(fs.statSync(path.join(dir,'three-maps/models/treasures',c.file+'.webp')).size<40000);
}
let saves=0,notices=0,timer,held;
const events={},storage=new Map();
global.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
global.addEventListener=(k,f)=>{events[k]=f};
global.document={hidden:false,addEventListener:global.addEventListener,createElement:()=>({setAttribute(){}})};
const set=(k,v)=>storage.set(k,JSON.stringify(v));
const timers=[global.setTimeout,global.clearTimeout];
global.setTimeout=f=>timer=f;global.clearTimeout=()=>{timer=null};
const receive=()=>{events.pageshow();timer()};
const lx={bag:()=>r.bag,profSave(){},toast:()=>notices++,meAv:()=>true,busy:()=>false};
set('mz.id','player1');
set('yunhu.story.v2',story);
reward.receiveFurniture(r.RM,lx,()=>saves++);
receive();assert.equal(saves,0);
story.got=[{name:'青竹笛'},{name:'虹橋屏風'}];set('yunhu.story.v2',story);
r.RM.visit={room:{}};receive();assert.equal(saves,0);r.RM.visit=null;
storage.set('mz.flute.who','someone');receive();assert.equal(saves,0);storage.delete('mz.flute.who');
set('yunhu.wild.v1',{who:'other'});receive();assert.equal(saves,0);set('yunhu.wild.v1',{who:'player1'});
receive();assert.equal(saves,1);assert.equal(r.ST().inv[338],1);assert(!r.ST().inv[339]);
story.got=items.map(c=>({name:c.n}));story.got.push(story.got[1]);
set('yunhu.story.v2',story);
events.storage({key:'yunhu.story.v2'});timer();receive();assert.equal(saves,2);assert.equal(notices,2);
assert.equal(r.bag.yunhuFurniture,127);
for(let i=338;i<=344;i++)assert.equal(r.ST().inv[i],1);
[global.setTimeout,global.clearTimeout]=timers;
const opened=new Map();
global.MutationObserver=class{constructor(fn){this.fn=fn}observe(node){opened.set(node,this.fn)}};
const page={querySelector:k=>k==='[data-yh-rewards]'?page.section:null,insertBefore(s){page.section=s}};
const panel={querySelector:()=>page,addEventListener:(k,fn)=>panel.click=fn};
const ui={},msg={querySelector:()=>null,insertAdjacentHTML:(where,l)=>msg.icon=l};
global.LakeDizi={setActive:v=>{held=v}};
const current={got:[],holdDizi:1},click=()=>panel.click({target:{closest:()=>true},stopPropagation(){}});
bind({S:current,save(){}},ui,panel,msg);click();assert(!held);
current.got=story.got;opened.get(panel)();assert(held);
click();assert(!held);click();assert(held);
assert.match(page.section.innerHTML,/7 \/ 7/);assert.match(book({}),/0 \/ 7/);
for(const c of items){
  assert(page.section.innerHTML.includes(c.n));
  msg.textContent='小任務完成　1 / 12　・　'+c.n;opened.get(msg)();
  assert(msg.icon.includes(c.file));
}
let prize;
opened.get(ui)([{addedNodes:[{id:'lkPic',classList:{contains:()=>true},querySelector:()=>({textContent:'虹橋屏風',insertAdjacentHTML:(k,v)=>prize=v})}]}]);
assert(prize.includes('01_Hongqiao'));
function checkCode(code,expected) {
  const x=r.readCode(code);assert(x);
  assert.deepEqual(x.room.inv,expected.ST().inv);
  assert.equal(x.coins,expected.bag.coins);assert.equal(x.shop.clo2,317);
  assert.deepEqual(x.acc,['acc85']);assert.deepEqual(x.frz.it,[[10,50,3,8,1]]);
  for(const i of [1,3,7,9,14])assert.equal(x.look[i],expected.me.look[i]);
  assert.deepEqual(x.room.it.map(t=>t[0]),expected.ST().it.map(t=>t[0]));
}
checkCode(r.lookCode(),r);checkCode(orig.lookCode(),orig);
orig.ST().inv[337]=2;checkCode(orig.lookCode(),orig);
// 沒有茶譜的碼（YHF1）和有茶譜的碼（YHF2）都要讀得回來
for(let i=274;i<344;i++)r.ST().inv[i]=i%3+1;
delete r.ST().inv[344];checkCode(r.lookCode(),r);
r.ST().inv[344]=1;
r.ST().it=[];
for(const c of furniture){
  const t=[338+c.k,0,c.wall?1.45:0,0];assert(r.freeSpot(t));r.ST().it.push(t);
}
checkCode(r.lookCode(),r);
if(html.includes('const previewHair=')||html.includes('previewHair=n=>')){
  r.me.look[1]=69;r.me.look[14]=0x345678;r.me.look[18]=2;
  checkCode(r.lookCode(),r);assert.equal(r.readCode(r.lookCode()).look[18],2);
}
(async()=>{
  assert.equal(downloads,0);
  for(const f of furniture){
    const load=()=>new Promise(ok=>r.RM.model(f,ok)),g=await load();assert.equal(g,await load());
    const b=new T.Box3().setFromObject(g),size=b.getSize(new T.Vector3());
    for(const [a,c] of [[size.x,f.w],[size.y,f.h],[size.z,f.d]])assert(Math.abs(a-c)<.003,f.n);
    assert(Math.abs(f.wall?b.min.z:b.min.y)<.001);
    assert.equal(r.SCL(f.c),'u');
    const wrapper=new T.Group();wrapper.add(g.clone());
    r.place(wrapper,[338+f.k,0,f.wall?1.45:0,0]);
    if(f.wall)assert(wrapper.position.z< -2.45);
    if(f.small){
      const top=r.FURN.findIndex(c=>c.top&&!c.wall);
      r.ST().it=[[top,0,0,0]];
      r.place(wrapper,[338+f.k,0,0,0]);assert.equal(wrapper.position.y,r.FURN[top].top);
    }
  }
  assert.equal(downloads,7);
  console.log('PASS 雲湖 · 8 rewards, icons, ownership, old saves, code round-trip, furniture models, anchors, placement & cache');
})().catch(e=>{console.error(e);process.exitCode=1});
