// node tools/test/unit/yunhu-chorus.test.cjs [path to public/]
'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const src=fs.readFileSync(path.join(root,'three-maps/lakebamboo.js'),'utf8');
const noop=()=>{},names=['梅花仙','蘭花仙','竹仙','菊花仙'];
function element(){
  const classes=new Set();
  return {style:{},children:[],textContent:'',append(...items){this.children.push(...items)},setAttribute:noop,remove:noop,
    classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k),contains:k=>classes.has(k)}};
}
async function stage(w,h){
  const listeners=new Set(),document={createElement:element},window={
    addEventListener:(key,fn)=>listeners.add(fn),removeEventListener:(key,fn)=>listeners.delete(fn)};
  vm.runInNewContext(src,{document,window,performance,Path2D:class{},setTimeout:noop});
  const uniforms={lane:{value:new T.Vector4()},laneR:{value:new T.Vector2(4,0)}};
  const H={},cam=new T.PerspectiveCamera(63,w/h,.15,900),X={camera:cam,scene:new T.Scene(),zone:{ground:()=>0,uniforms}};
  const list=names.map((name,i)=>{const x=(i-1.5)*(w<h?.86:.98),G=new T.Group();G.position.set(x,0,0);return {name,G,x,z:0}});
  const cast={list,byName:name=>list.find(n=>n.name===name)},el=element(),tip=element();
  Object.assign(el,{clientWidth:w,clientHeight:h,querySelector:k=>k==='p'?tip:null});
  let start,finish,opts,won=0;
  const over=new Promise(r=>finish=r),begun=new Promise(r=>start=r);
  const c={el,cam,over,begun,finish,ready:true,hold:true,add:noop,hint:noop,nearX:(e,people)=>people.indexOf(e.target),
    go(){c.hold=false;start()}};
  const PL={tall:()=>w<h,ringAt:noop,glow:()=>new T.Sprite(),hiss:noop,play:async(id,o,run)=>{
    opts=o;cam.position.set(0,1.5,Math.max(3,o.w/(Math.tan(cam.fov*Math.PI/360)*cam.aspect)));
    cam.lookAt(0,.88,0);cam.updateMatrixWorld(true);await run(c);return c.over
  }};
  const G={tone:noop,buzz:noop,good:()=>won++},env={T,H,X,G,cast,wait:async()=>{}};
  const result=window.LakeBamboo(env,PL).song(1,names,[0,0],[0,4.6]);
  const key=(k,repeat=false)=>{for(const fn of listeners)fn({key:k,repeat,preventDefault:noop,stopImmediatePropagation:noop})};
  assert.ok(!opts.how.join('').includes('記住'));assert.equal(uniforms.laneR.value.y,1);
  assert.equal(el.children.length,0);key('Enter');await begun;
  const [row,cue]=el.children;
  return {c,list,row,cue,tip,opts,key,result,listeners,uniforms,won:()=>won,active:()=>row.children.findIndex(b=>b.classList.contains('on'))};
}
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
  test('四姊妹看到就接唱，錯按或慢拍保留原進度 '+w+'×'+h,async()=>{
    const {c,list,row,cue,tip,key,result,listeners,won,active,uniforms}=await stage(w,h);
    assert.equal(row.children.length,4);
    for(let j=0;j<23;j++){
      const i=active();assert.ok(i>=0&&cue.textContent.includes(names[i]));
      const left=parseFloat(cue.style.left);assert.ok(left>0&&left<w);
      const before=tip.textContent;
      key(String(1+(i+1)%4));key(String(i+1),true);c.tick(6);
      assert.equal(active(),i);assert.equal(tip.textContent,before);
      if(j%3===0)c.down({target:list[i].G});
      else if(j%3===1)row.children[i].onclick({stopPropagation:noop});
      else key(String(i+1));
      assert.ok(row.children[i].classList.contains('sung'));assert.notEqual(tip.textContent,before);
      const progress=tip.textContent;
      key(String(i+1));assert.equal(tip.textContent,progress);
      c.tick(2);
    }
    assert.equal(await result,true);assert.equal(won(),1);assert.equal(listeners.size,0);
    assert.deepEqual(uniforms.laneR.value.toArray(),[4,0]);
  });
}
test('準時接唱等到下一拍才換人，離開後放開鍵盤',async()=>{
  const {c,key,result,active,listeners,won,uniforms}=await stage(360,800);
  const i=active();key(String(i+1));c.tick(.1);assert.equal(active(),i);
  c.tick(1.1);assert.notEqual(active(),i);
  c.finish(false);assert.equal(await result,false);assert.equal(listeners.size,0);
  c.tick(20);assert.equal(won(),0);assert.deepEqual(uniforms.laneR.value.toArray(),[4,0]);
});
