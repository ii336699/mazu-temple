// node tools/test/unit/yunhu-dialogue.test.cjs [path to public/]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
function section(file,from,to){
  const s=fs.readFileSync(path.join(root,'three-maps',file),'utf8'),a=s.indexOf(from),b=s.indexOf(to,a);
  assert.ok(a>=0&&b>a,file+' '+from);
  return s.slice(a,b);
}
const host=section('host.js','let tk=0,','/* ---------- 畫面');
const dialogue=section('lake.js','function talkCast(lines)','/* 互動只交給');
const turn=()=>new Promise(setImmediate);
const noop=()=>{};

function game(width,height){
  const ox=6000,X={x:51.5,z:-24.2},ground=(x,z)=>7+.045*(z-X.z);
  const player={pos:new T.Vector2(X.x+ox,X.z)},scene=new T.Scene();
  function npc(name,x,z,h){
    const G=new T.Group();scene.add(G);
    G.userData.body={userData:{h}};
    return {name,x,z,G};
  }
  // 蘭花谷實測站位。舊的單人鏡位在直式下會把小盞放到畫面外。
  const orchid=npc('蘭花仙',51.5,-26.6,1.38),kid=npc('小盞',52.612,-26.098,1.16);
  const camera=new T.PerspectiveCamera(55,width/height,.15,900),gy=ground(player.pos.x,X.z);
  const base=new T.Vector3(player.pos.x,gy+1.3+4.6*Math.sin(.25),X.z+4.6*Math.cos(.25));
  const focus=new T.Vector3(player.pos.x,gy+1,X.z);
  const classes=new Set(),classList={add:s=>classes.add(s),remove:s=>classes.delete(s),contains:s=>classes.has(s)};
  const box={querySelector:()=>({})},H={},window={LakeStory:{H},YUNHU_EMBED:{}};
  let clock=0,arrivals=0;
  const g={T,camera,ox,X,ground,me:()=>player,open:()=>true,id:'cloudlake',zoneId:'cloudlake',
    UP:new T.Vector3(0,1,0),PICT:new Set(['zhulin']),performance:{now:()=>clock},window,H,
    document:{body:{classList}},$:()=>box,cast:{byName:name=>[orchid,kid].find(n=>n.name===name)},
    kid,away:()=>false,run:1,alive:noop,faceMe:noop,comeKid:async()=>{arrivals++},
    quick:false,setInterval:noop,clearInterval:noop};
  vm.runInNewContext('const {min,max,hypot,sin,cos,abs,PI}=Math;'+host+dialogue+';this.start=talk;',g);
  function frame(){
    // 小鎮每幀先架回走路鏡頭，再由 talkView 套上對話鏡位。
    clock+=1000/30;
    camera.position.copy(base);camera.lookAt(focus);camera.updateMatrixWorld();
    return g.talkView();
  }
  function settle(){for(let i=0;i<50;i++)frame()}
  function framed(){
    const actors=[[X.x,X.z,1.7],[orchid.x,orchid.z,1.38],[kid.x,kid.z,1.16]];
    for(const [x,z,h] of actors)for(const dx of [-.23,.23])for(const y of [0,h+.15]){
      const p=new T.Vector3(ox+x+dx,ground(ox+x,z)+y,z).project(camera);
      assert.ok(Math.abs(p.x)<1&&p.y>-.66&&p.y<1&&Math.abs(p.z)<1,
        '角色或頭飾出框、被對話欄蓋住 '+[x,y,z]+' → '+p.toArray());
    }
  }
  function released(){
    assert.equal(frame(),false);
    assert.ok(camera.position.distanceTo(base)<1e-7);
    assert.ok(camera.getWorldDirection(new T.Vector3()).distanceTo(focus.clone().sub(base).normalize())<1e-7);
  }
  return {g,H,orchid,kid,camera,frame,settle,framed,released,box,classList,get arrivals(){return arrivals}};
}

for(const [w,h] of [[1280,720],[390,844],[844,390]]){
  test('換人、玩家回話及旁白保留三人鏡位 '+w+'×'+h,async()=>{
    const v=game(w,h),{g,H,orchid,kid,box,camera}=v;
    const lines=['蘭花仙｜小聲一點。','小盞｜我也來聞！','（風吹過蘭花谷。）','你｜聞到了嗎？',
      '蘭花仙｜再試一次。','小盞｜好！'];
    const done=g.start(1,lines);
    await turn();
    const group=H.talkCast;
    assert.deepEqual([...group],[orchid,kid]);
    v.settle();v.framed();
    const pos=camera.position.clone(),rot=camera.quaternion.clone();
    for(const line of lines){
      assert.equal(H.talkCast,group,'整段對話沿用同一份角色清單');
      const who=g.cast.byName(line.split('｜')[0]);
      if(who)assert.equal(H.face,who,'表情和朝向仍交給當句說話的人');
      for(let i=0;i<30;i++){
        assert.ok(v.frame());
        assert.ok(camera.position.distanceTo(pos)<1e-6);
        assert.ok(camera.quaternion.angleTo(rot)<1e-6);
      }
      box.onclick();box.onclick();await turn();
    }
    await done;
    assert.equal(v.arrivals,1);assert.equal(H.lock,false);assert.equal(H.talkCast,null);
    assert.ok(v.frame(),'說完先平滑退回');v.settle();v.released();
  });
}

test('同一段對話旋轉螢幕會重新取景，空角色清單讓出鏡頭',()=>{
  const v=game(1280,720),{camera,H}=v;
  v.classList.add('lktalk');H.talkCast=[v.orchid,v.kid];
  v.settle();v.framed();
  const pos=camera.position.clone();
  camera.aspect=390/844;camera.updateProjectionMatrix();
  v.settle();v.framed();
  assert.ok(camera.position.distanceTo(pos)>.5);
  H.talkCast=[];H.lookAt=v.kid;
  v.settle();v.released();
});

test('過場、指定鏡頭和畫中世界立即取得控制權',()=>{
  const v=game(390,844);
  v.classList.add('lktalk');v.H.talkCast=[v.orchid,v.kid];
  for(const prop of ['cam','view','film']){
    v.settle();assert.ok(v.frame());
    v.H[prop]={};v.released();v.H[prop]=null;
  }
  v.settle();assert.ok(v.frame());v.g.id='zhulin';v.released();
});
