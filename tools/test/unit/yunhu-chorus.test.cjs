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
  return {style:{setProperty(k,v){this[k]=v}},children:[],textContent:'',append(...items){this.children.push(...items)},setAttribute:noop,remove:noop,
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
  let start,finish,opts,won=0,missed=0;
  const over=new Promise(r=>finish=r),begun=new Promise(r=>start=r);
  const c={el,cam,over,begun,finish,ready:true,hold:true,add:noop,hint:noop,nearX:(e,people)=>people.indexOf(e.target),
    go(){c.hold=false;start()}};
  const PL={tall:()=>w<h,ringAt:noop,glow:()=>new T.Sprite(),hiss:noop,play:async(id,o,run)=>{
    opts=o;cam.position.set(0,1.5,Math.max(3,o.w/(Math.tan(cam.fov*Math.PI/360)*cam.aspect)));
    cam.lookAt(0,.88,0);cam.updateMatrixWorld(true);await run(c);return c.over
  }};
  const G={tone:noop,buzz:noop,good:()=>won++,bad:()=>missed++},env={T,H,X,G,cast,wait:async()=>{}};
  const result=window.LakeBamboo(env,PL).song(1,names,[0,0],[0,4.6]);
  const key=(k,repeat=false)=>{for(const fn of listeners)fn({key:k,repeat,preventDefault:noop,stopImmediatePropagation:noop})};
  assert.ok(!opts.how.join('').includes('記住'));assert.equal(uniforms.laneR.value.y,1);
  assert.equal(el.children.length,0);key('Enter');await begun;
  const [row,cue]=el.children;
  return {c,list,row,cue,tip,opts,key,result,listeners,uniforms,document,missed:()=>missed,won:()=>won,active:()=>row.children.findIndex(b=>b.classList.contains('on'))};
}
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
  test('四姊妹看到就接唱，時間內點錯可補按 '+w+'×'+h,async()=>{
    const {c,list,row,cue,tip,key,result,listeners,won,active,uniforms}=await stage(w,h);
    assert.equal(row.children.length,4);
    for(let j=0;j<23;j++){
      const i=active();assert.ok(i>=0&&cue.textContent.includes(names[i]));
      assert.ok(list[i].G.userData.speak>0);
      list.forEach(({G},j)=>{
        assert.equal(Math.sign(G.userData.look-G.rotation.y),Math.sign(i-j));
        assert.ok(!G.userData.hop);
      });
      const left=parseFloat(cue.style.left);assert.ok(left>0&&left<w);
      const before=tip.textContent;
      key(String(1+(i+1)%4));key(String(i+1),true);c.tick(.35);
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
    assert.ok(list.every(({G})=>G.userData.look===undefined));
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
test('每拍兩秒，只重唱逾時的那一句，四句可依序完成',async()=>{
  const {c,active,key,tip,cue,row,missed,won,result}=await stage(390,844);
  const hit=()=>{key(String(active()+1));c.tick(2)};
  const lengths=[4,5,6,8];
  for(let n=0;n<lengths.length;n++){
    const first=active(),before=tip.textContent;
    assert.match(before,new RegExp('^第 '+(n+1)+' / 4 句'));
    for(let i=1;i<lengths[n];i++)hit();
    c.tick(1);assert.equal(row.style['--left'],'0.5');
    c.tick(.5);assert.ok(row.classList.contains('urgent'));
    c.tick(.5);assert.equal(active(),-1);assert.equal(missed(),n+1);
    assert.equal(tip.textContent,before);assert.ok(cue.textContent.includes('第 '+(n+1)+' 句'));
    key(String(first+1));c.tick(1.1);assert.equal(active(),-1);
    c.tick(.11);assert.equal(active(),first);assert.equal(tip.textContent,before);
    assert.equal(row.style['--left'],'1');
    for(let i=0;i<lengths[n];i++){c.tick(1.99);hit()}
  }
  assert.equal(await result,true);assert.equal(missed(),4);assert.equal(won(),1);
});
test('轉向或暫離時暫停倒數，重唱提示期間離開不會重啟',async()=>{
  const {c,active,result,missed,document,listeners}=await stage(844,390);
  c.ready=false;c.tick(4);c.ready=true;
  document.hidden=true;c.tick(10);document.hidden=false;
  assert.equal(missed(),0);
  c.tick(2);assert.equal(missed(),1);
  c.finish(false);assert.equal(await result,false);
  c.tick(4);assert.equal(active(),-1);assert.equal(listeners.size,0);
});
