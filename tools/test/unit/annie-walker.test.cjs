// node tools/test/unit/annie-walker.test.cjs [path to public/]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function section(a,b){
  const from=html.indexOf(a),to=html.indexOf(b,from);
  assert.ok(from>=0&&to>from,'Missing source '+a);
  return html.slice(from,to);
}
const code=section('/* ANNIE16 start.', '/* ANNIE16 end */');
const movement=section('function npcStep(x,z)','function npcGoOK(');
class Point{
  constructor(x,y){this.set(x,y)}
  set(x,y){this.x=x;this.y=y}
  copy(p){this.set(p.x,p.y)}
  distanceTo(p){return Math.hypot(this.x-p.x,this.y-p.y)}
}
class Actor{
  constructor(look,{x,z}){
    this.look=look;this.pos=new Point(x,z);this.target=new Point(x,z);
    this.root={visible:true,position:{x,y:0,z}};
    this.legs=[{rotation:{}},{rotation:{}}];this.rotY=Math.PI;
    this.kit16={pose:t=>{this.pose=t},rest:()=>{this.pose=null},dispose:()=>{}};
  }
  setName(n){this.name=n}
  moveTo(x,z){this.target.set(x,z);this.path=[]}
  update(dt){
    const p=this.pos,d=p.distanceTo(this.target);
    if(d<.04)return;
    const k=Math.min(1,this.moveSpeed*dt/d);
    p.set(p.x+(this.target.x-p.x)*k,p.y+(this.target.y-p.y)*k);
  }
  dispose(){this.disposed=true}
}
function street(){
  const meAv=new Actor([],{x:38,z:-76}), noop=()=>{};
  const ctx={L:{},NL:{},window:{MZ_YUNHU_ON:1,MZ_MAPX:{zone:{}}},ISL:{},SHOPX:{},MAPON:true,
    me:{sp:false},meAv,Avatar:Actor,npcLook:l=>l.slice(),walkable:()=>true,
    miniOpen:false,customizing:false,myFly:false,F:false,pendingStation:null,tapMark:{},tapGy:0,tapGyS:-1,
    talkChip:null,talkN:null,toast:noop,markDirty:noop,updateStandBtn:noop,stopFollow:noop,closeSheet:noop,
    busy:()=>false,walkTo:(x,z)=>meAv.moveTo(x,z),TAP_FAR:25,tapSees35:()=>true,
    HAIR2_WAIT:new Set(),HEAD2:{wait:new Set()},AV_ALL:new Set(),lerpAngle:(a,b,k)=>a+(b-a)*k,
    dialogues:0,annieTalk:()=>ctx.dialogues++};
  vm.runInNewContext(movement+code+'\nthis.w=annieWalk16;this.route=annieRoute16;',ctx);
  ctx.tick=(n=1,town=true,made=0)=>{let d;for(let i=0;i<n;i++)d=ctx.annieTick16(1/60,meAv.pos,town,made);return d};
  return ctx;
}
test('uses the existing map and tap dispatcher without changing the numbered NPCS roster',()=>{
  assert.doesNotMatch(section('const NPCS=[','const NB='),/annie/i);
  assert.doesNotMatch(code,/\bNPCS\s*\.|\bNB\s*\./);
  assert.match(html,/if\(LIFE\?\.annieTap\?\.\(raycaster\)\) return/);
  assert.match(html,/if\(talkN===annieResident16\)annieMeet16/);
  const map=section('const MMAP=','/*SHOPS>>*/');
  assert.match(map,/k:"annie",n:"Annie",\.\.\.LIFE\.anniePoint\(\),c:CAT\[4\]/);
  assert.match(map,/if\(k==="annie"\) LIFE\.annieTrack\(\)/);
  assert.match(map,/mc\.height\/r\.height/);
  assert.match(map,/fit\.anniePending16/);
  assert.match(map,/drawAnnie16\(g,X\(a16.x\),Y\(a16.z\),d\)/);
});
test('test hosts only, paced spawning, stops facing the player, handles world taps',()=>{
  const g=street();
  g.window.MZ_YUNHU_ON=0;g.tick();assert.equal(g.annieNpc(),null);
  g.window.MZ_YUNHU_ON=1;g.tick(1,true,1);assert.equal(g.annieNpc(),null);
  assert.equal(g.tick(120),1);
  const a=g.annieNpc();
  assert.equal(a.av.look[1],62);assert.equal(a.av.name,'Annie');assert.equal(a.av.faceGoal,0);
  assert.equal(a.x,38);assert.equal(a.z,-77);
  const hit={ray:{},intersectObject:()=>[{object:a.av.root,distance:4}]};
  g.tapSees35=()=>false;assert.equal(g.L.annieTap(hit),false);
  g.tapSees35=()=>true;assert.equal(g.L.annieTap(hit),true);
  assert.equal(g.dialogues,1);assert.equal(g.meAv.faceGoal,Math.PI);
});
test('patrol reaches every waypoint on clear lanes and waits at an obstruction',()=>{
  const g=street();g.meAv.pos.set(45,-103);g.tick();
  const a=g.annieNpc();
  g.walkable=(x,z)=>Math.hypot(x-38,z+77)<.05;
  g.tick(150);assert.equal(a.x,38);assert.equal(a.z,-77);
  g.walkable=()=>true;
  const visited=new Set();
  for(let i=0;i<2400;i++){g.tick(6);visited.add(g.w.next)}
  assert.equal(visited.size,g.route.length);
  assert.equal(g.L.anniePoint().x,a.x);assert.equal(g.L.anniePoint().z,a.z);
});
test('navigation works before spawn and settles once only. Changing course releases the actor',()=>{
  const g=street();g.meAv.pos.set(0,0);g.tick(1,false);
  assert.equal(g.annieNpc(),null);assert.equal(g.annieTrack(),true);
  g.meAv.pos.set(46,-72);g.tick(240);
  assert.equal(g.annieNpc().x,38);
  g.meAv.pos.copy(g.meAv.target);g.tick(60);assert.equal(g.dialogues,1);
  g.meAv.pos.set(45,-72);g.annieTrack();g.meAv.moveTo(44,-68);g.tick(150);
  assert.equal(g.w.track,null);assert.ok(g.annieNpc().x>38);
});
test('cut moves around the player, then restores the original spot on completion or cancellation',()=>{
  const g=street();g.tick();g.annieCut(true);
  for(let i=0;i<40;i++){g.tick();assert.ok(g.annieNpc().av.pos.distanceTo(g.meAv.pos)>.6)}
  const a=g.annieNpc();assert.ok(a.av.pose>=0);
  g.tick(80);assert.ok(a.av.pose>1.25);
  g.tick(32);assert.equal(a.x,38);assert.equal(a.z,-77);assert.equal(a.av.pose,null);
  g.annieCut(true);g.tick(42);g.annieCut(false);assert.equal(a.x,38);assert.equal(a.z,-77);
});
test('chair-only jump and scene cleanup never activate a quest or leave a model behind',()=>{
  const g=street();g.meAv.pos.set(0,0);assert.equal(g.annieWarp(),false);
  g.me.sp=true;g.window.MZ_REGION='moon';assert.equal(g.annieWarp(),false);
  g.window.MZ_REGION=null;assert.equal(g.annieWarp(),true);g.tick();
  const a=g.annieNpc();
  assert.ok(g.meAv.pos.distanceTo(a.av.pos)<1.2);
  g.annieCut(true);g.tick(40);g.window.MZ_YH={on:true};g.tick();
  assert.equal(a.av.disposed,true);assert.equal(g.annieNpc(),null);assert.equal(g.dialogues,0);
  assert.equal(g.L.anniePoint().x,38);assert.equal(g.w.cut,-1);
});
test('preview keeps the player visible while orbiting, including against a blocked street',()=>{
  for(const obstructed of [false,true]){
    const g=street();g.tick();
    const a=g.annieNpc(),p=g.meAv.pos;
    if(obstructed)g.walkable=()=>false;
    g.sheetKind='lfNpcAnStyle';g.customizing=true;g.camera={position:{x:p.x,z:p.y-2}};
    g.tick(36);
    if(!obstructed)assert.ok(Math.abs(a.x-p.x)>.8);
    assert.equal(a.av.root.visible,!obstructed);
    g.camera.position={x:p.x+2*(a.x-p.x),z:p.y+2*(a.z-p.y)};
    g.tick();assert.equal(a.av.root.visible,false);
    g.camera.position={x:p.x-2*(a.x-p.x),z:p.y-2*(a.z-p.y)};
    g.tick();assert.equal(a.av.root.visible,true);
    g.annieCut(true);g.tick(40);g.customizing=false;g.tick();
    assert.equal(a.av.root.visible,true);assert.equal(a.x,38);assert.equal(a.z,-77);
    assert.equal(g.w.cut,-1);assert.equal(g.w.preview,null);
  }
});
