// node tools/test/unit/yunhu-cups.test.cjs [path to public/]
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const T=require(path.join(root,'lib/three128a.js'));
const source=fs.readFileSync(path.join(root,'three-maps/lakeplay.js'),'utf8');
const noop=()=>{},turn=()=>new Promise(setImmediate);

async function game(width,height,part){
  const classList={add:noop,remove:noop},hint={classList},exit={},keys=new Set();
  const el={classList,clientWidth:width,clientHeight:height,setPointerCapture:noop,
    getBoundingClientRect:()=>({left:0,top:0,width,height}),
    querySelector:selector=>selector==='button'?exit:hint};
  const ctx=new Proxy({},{get:()=>()=>({addColorStop:noop})});
  const document={body:{classList},getElementById:()=>el,createElement:()=>({getContext:()=>ctx})};
  const window={},localStorage={getItem:()=>'{"杯裡的小盞":1}'};
  vm.runInNewContext(fs.readFileSync(path.join(root,'three-maps/folk.js'),'utf8'),{THREE:T,window,location:{search:''},URLSearchParams});
  vm.runInNewContext(source,{window,document,localStorage,performance,
    addEventListener:(type,fn)=>keys.add(fn),removeEventListener:(type,fn)=>keys.delete(fn)});
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,width/height,.15,900),H={},saves=[];
  const play=window.LakePlay({T,H,X:{camera:cam},F:window.LakeFolk,S:{part},G:{ear:noop,buzz:noop,tok:noop,good:noop,bad:noop},
    cast:{list:[]},save:()=>saves.push(JSON.parse(JSON.stringify(part))),alive:noop,isRun:()=>true,
    addPoint:noop,drop:noop,wait:turn,fade:async f=>f(),extra(o,...p){o.position.set(...p);scene.add(o)}});
  const done=play.cups(1);
  await turn();
  const frame=(n=1)=>{for(let i=0;i<n;i++)H.cam.apply(1/60);cam.updateMatrixWorld()};
  frame();
  const {cu}=H.brush,state=()=>H.brush.st;
  const until=phase=>{
    for(let j=0;j<600&&state().phase!==phase;j++)frame();
    assert.equal(state().phase,phase);
  };
  const tap=i=>{
    const o=cu[i],v=o.getWorldPosition(new T.Vector3());
    v.y+=o.userData.top;v.project(cam);
    assert.ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.95&&Math.abs(v.z)<1,'杯子在畫面內');
    const e={pointerId:1,target:el,clientX:width*(1+v.x)/2,clientY:height*(1-v.y)/2};
    el.onpointerdown(e);el.onpointerup(e);
  };
  const key=i=>keys.forEach(fn=>fn({key:String(i+1),preventDefault:noop,stopImmediatePropagation:noop}));
  const finish=async expected=>{
    if(!expected)exit.onclick();else frame(130);
    await turn();
    assert.equal(H.brush,null);assert.equal(keys.size,0);assert.equal(scene.children.length,0);
    assert.equal(await done,expected);
  };
  return {frame,state,tap,key,until,finish,saves,cu,scene,cam,hint};
}

for(const [width,height] of [[1280,720],[390,844],[844,390],[320,568],[768,1024]]){
  test('杯裡的小盞：從三杯到七杯，五回依次加速。'+width+'×'+height,async()=>{
    const g=await game(width,height,{}),{cu}=g;
    const doll=g.scene.getObjectByName('小盞玩偶');
    let lastFrames=Infinity;
    for(let r=0;r<5;r++){
      g.until('show');g.frame(32);g.scene.updateMatrixWorld(true);
      assert.equal(cu.length,3+r);
      assert.equal(g.state().ph,r);
      assert.ok(g.hint.textContent.includes((r+1)+' / 5 回'));
      assert.ok(doll.visible&&doll.userData.H);
      const tracked=doll.parent;
      assert.equal(cu[g.state().answer],tracked);
      let lastX=-Infinity;
      for(const o of cu){
        assert.ok(o.userData.lid.rotation.x< -1);
        assert.equal(o.userData.fill,undefined);
        assert.equal(o.userData.lid.children[0].material,cu[0].userData.lid.children[0].material);
        const x=width*(1+o.localToWorld(new T.Vector3(0,.115,0)).project(g.cam).x)/2;
        assert.ok(x-lastX>=Math.min(44,width/8),'直式也能分別點到每只杯子');
        lastX=x;
        for(const dx of [-.12,.12]){
          const p=o.localToWorld(new T.Vector3(dx,.15,0)).project(g.cam);
          assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1,'左右杯緣可見');
        }
      }
      g.tap(0);g.key(0);assert.equal(g.state().phase,'show');
      g.until('shuffle');
      assert.equal(doll.visible,false);
      g.key(1);g.tap(1);assert.equal(g.state().phase,'shuffle');
      let frames=0,arc=false,changes=0,where=g.state().answer;
      while(g.state().phase==='shuffle'&&frames++<500){
        g.frame();
        assert.equal(doll.parent,tracked);
        assert.equal(doll.visible,false);
        for(let i=0;i<cu.length;i++){
          const a=cu[i];
          assert.equal(a.userData.lid.rotation.x+0,0);
          for(let j=i+1;j<cu.length;j++){
            assert.ok(a.position.distanceTo(cu[j].position)>.24*a.scale.x,'移動時沒有穿杯');
            if(Math.abs(a.position.z-cu[j].position.z)>.32*a.scale.x)arc=true;
          }
        }
        if(g.state().answer!==where){changes++;where=g.state().answer}
      }
      assert.ok(arc);assert.ok(changes>=2+r);
      assert.equal(g.state().phase,'pick');assert.equal(g.state().step,5+2*r);
      assert.doesNotMatch(g.hint.textContent,/鐘槌/);
      assert.ok(frames/g.state().step<lastFrames);
      lastFrames=frames/g.state().step;
      assert.equal(g.saves.length,r);
      const slot=cu.indexOf(tracked);
      if(r===1)g.key(slot);else g.tap(slot);
      g.key((slot+1)%cu.length);
      g.frame(40);
      assert.equal(g.state().phase,'reveal');
      assert.ok(doll.visible);
      assert.ok(tracked.userData.lid.rotation.x< -1);
      assert.equal(g.saves.at(-1).cup,r+1);
      assert.equal(g.saves.length,r+1);
    }
    g.until('hammer');assert.match(g.hint.textContent,/鐘槌/);
    await g.finish(true);
  });
}
test('杯裡的小盞：猜錯會揭曉並重試當回，途中離開時只保留過關進度',async()=>{
  const part={cup:1,cupOrder:[1,0,3,4,2]},g=await game(390,844,part);
  g.until('pick');
  const right=g.state().answer,bad=(right+1)%4;
  g.tap(bad);g.frame(25);
  assert.equal(g.state().phase,'reveal');
  assert.ok(g.cu[bad].userData.lid.rotation.x< -1);
  const doll=g.scene.getObjectByName('小盞玩偶');
  assert.equal(doll.visible,false);
  g.frame(45);assert.ok(doll.visible);assert.equal(doll.parent,g.cu[right]);
  g.until('show');assert.equal(g.cu.length,4);assert.equal(g.saves.length,0);
  g.until('pick');g.tap(g.state().answer);g.until('shuffle');
  assert.equal(g.cu.length,5);assert.equal(part.cup,2);assert.equal(part.cupOrder,undefined);
  await g.finish(false);
  const retry=await game(844,390,part);
  assert.equal(retry.cu.length,5);
  retry.until('pick');retry.key(retry.state().answer);assert.equal(part.cup,3);
  await retry.finish(false);
  const six=await game(390,844,part);
  assert.equal(six.cu.length,6,'第三回已完成的舊存檔接六杯，不提早給鐘槌');
  six.until('pick');six.tap(six.state().answer);assert.equal(part.cup,4);
  await six.finish(false);
  const seven=await game(390,844,part);
  assert.equal(seven.cu.length,7);
  seven.until('pick');seven.tap((seven.state().answer+1)%7);seven.until('show');
  assert.equal(part.cup,4);assert.equal(seven.cu.length,7);assert.equal(seven.saves.length,0);
  seven.until('pick');seven.tap(seven.state().answer);assert.equal(part.cup,5);
  await seven.finish(false);
  const won=await game(1280,720,part);
  assert.equal(won.state().phase,'hammer');await won.finish(true);
});
test('第六、七杯可以用最右邊的數字鍵掀蓋，不能在換位中作答',async()=>{
  for(const cup of [3,4]){
    const g=await game(1280,720,{cup}),last=cup+2;
    g.until('shuffle');g.key(last);assert.equal(g.state().phase,'shuffle');
    g.until('pick');g.key(last);
    assert.equal(g.state().phase,'reveal');g.frame(25);
    assert.ok(g.cu[last].userData.lid.rotation.x< -1);
    await g.finish(false);
  }
});
test('六杯、七杯在平板橫放時，左右最外側的小盞玩偶也能完整入鏡',async()=>{
  for(const cup of [3,4]){
    const g=await game(1240,800,{cup}),v=new T.Vector3();
    const doll=g.scene.getObjectByName('小盞玩偶');
    for(const edge of [g.cu[0],g.cu.at(-1)]){
      edge.add(doll);g.frame(3);g.scene.updateMatrixWorld(true);
      doll.traverse(m=>{
        const a=m.geometry?.attributes?.position;
        if(!a)return;
        for(let i=0;i<a.count;i++){
          v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).project(g.cam);
          assert.ok(Math.abs(v.x)<1&&Math.abs(v.y)<1,'完整看到兩個髮髻');
        }
      });
    }
    await g.finish(false);
  }
});
