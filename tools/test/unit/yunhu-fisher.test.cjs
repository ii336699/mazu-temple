// node tools/test/unit/yunhu-fisher.test.cjs [path to public/]
'use strict';
const fs=require('node:fs'),path=require('node:path');
const test=require('node:test'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const src=fs.readFileSync(path.join(root,'three-maps/lake.js'),'utf8');
function part(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i);
 assert.ok(i>=0&&j>i,a);
 return src.slice(i,j);
}
const setup=new Function('TESTING',[
 'const P={},GATE={},window={YUNHU_EMBED:{}},journal={},AGAIN={},today=()=>5,wearAntler=()=>false;',
 'const S={main:17,side:{},part:{},got:[]},flags={fish:0,antler:false},antlerOn=()=>flags.antler;',
 'const WILD=()=>({legends:()=>Array(flags.fish)});let sideOn=null;const startSide=q=>{sideOn=q};',
 part('const teaHint=','const playerName='),
 part('const MAIN=[','/* 播放《'),part('const SIDE=[','/* ---------- running it'),
 part('const sideWait=','function abort()'),part('const sideOpen=','/* ---------- 平常聊天'),
 part('const FI=','/* 片尾再看一次'),part('function chapterRows()','async function jump()'),
 'return {S,flags,book(){book();return journal.innerHTML},',
 'buttons(){return SIDE.filter(q=>q.who==="老漁翁"&&sideReady(q)).map(q=>({id:q.id,...sideAction(q)}))},',
 'active:()=>sideOn?.id,reset(){sideOn=null}}'
].join('\n'));
const fishRows=g=>Array.from(g.book().matchAll(/data-side="(cl_s1[012])"/g),m=>m[1]);
test('a legendary fish unlocks a separate rod trade alongside both required quests',()=>{
 const g=setup(false),{S,flags}=g;
 assert.deepEqual(fishRows(g),['cl_s10']);
 flags.fish=1;
 for(const id of ['cl_s10','cl_s11']){
  assert.deepEqual(fishRows(g),[id,'cl_s12']);
  const [task,offer]=g.buttons();
  assert.equal(task.id,id);assert.equal(offer.label,'換江山竿');
  offer.go();task.go();assert.equal(g.active(),'cl_s12');
  g.reset();
  assert.deepEqual(fishRows(g),[id,'cl_s12']);
  task.go();offer.go();assert.equal(g.active(),id);
  g.reset();S.side[id]=1;
 }
 assert.deepEqual(fishRows(g),['cl_s12']);
 S.side.cl_s12=1;
 assert.deepEqual(fishRows(g),[]);
});
test('continuing a glide, stale inventory and the overnight lock respect eligibility',()=>{
 const g=setup(false),{S,flags}=g;
 flags.fish=1;S.part.fly=2;
 assert.deepEqual(fishRows(g),['cl_s10','cl_s12']);
 flags.antler=true;
 assert.deepEqual(fishRows(g),['cl_s11','cl_s12']);
 flags.antler=false;S.part.fly=3;
 assert.deepEqual(fishRows(g),['cl_s11','cl_s12']);
 const [task,offer]=g.buttons();
 flags.fish=0;offer.go();assert.equal(g.active(),undefined);
 S.part={night:1,eve:5};S.main=18;flags.fish=1;
 task.go();offer.go();assert.equal(g.active(),undefined);
 assert.deepEqual(fishRows(g),[]);
});
test('the original journal hides future titles, rewards and the ending while retaining the test menu',()=>{
 for(const testing of [false,true]){
  const g=setup(testing);
  for(let i=0;i<=32;i++){
   g.S.main=i;
   const html=g.book();
   assert.equal(html.includes('data-a="hop"'),testing);
   if(i<9)assert.doesNotMatch(html,/梅蘭菊無竹|虹橋屏風/);
   if(i<15)assert.doesNotMatch(html,/流雲琴案/);
   assert.equal(html.includes('爺爺去哪了'),i>=19);
   assert.equal(html.includes('青山玉簪'),i>=31);
   assert.equal(html.includes('如影隨行'),i>=31);
   assert.equal(html.includes('再看一次'),i===32);
   if(i<32)assert.doesNotMatch(html,/小盞大俠回來了/);
  }
 }
});
