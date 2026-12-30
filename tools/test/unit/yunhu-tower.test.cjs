// Exercise the embedded exit against the map API without the standalone toolbar.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../../../public'));
const src = fs.readFileSync(path.join(root,'three-maps/host.js'), 'utf8');
const start = src.indexOf('let outB=null'), end = src.indexOf('/* ---------- 小地圖',start);
assert.ok(start >= 0 && end > start);

function game(id){
  const g = {on:true, id, busy:false, calls:[], window:{}, buttons:[], overlays:new Set(),
    setInterval(fn){ g.tick = fn; },
    EM: {ready:()=>true, async enter(dest,opt){
      g.calls.push([dest,!!opt?.tower]);
      await Promise.resolve();
      g.id = dest;
    }},
    document:{
      body:{classList:{contains:k=>g.overlays.has(k),toggle(){}},
        append(o){ o.isConnected = true; g.buttons.push(o); }},
      createElement:()=>({}),
      querySelector:sel=>sel.split(',').some(key=>g.overlays.has(key)) ? {} : null
    }
  };
  vm.runInNewContext(src.slice(start,end),g);
  g.tick();
  return g;
}

test('from a painting return to the gallery, then leave at the tower landing',async()=>{
  const g = game('taiye'), b = g.buttons[0];
  assert.equal(b.textContent,'回畫閣');
  await b.onclick();
  assert.equal(b.textContent,'出塔');
  assert.equal(b.hidden,false);
  const pending = b.onclick();
  assert.equal(b.hidden,true);
  assert.equal(await b.onclick(),false);
  await pending;
  assert.deepEqual(g.calls,[['shuge',false],['cloudlake',true]]);
  assert.equal(b.hidden,true);
  assert.equal(g.buttons.length,1);
});

test('dialogs, activities and transitions temporarily suppress the exit',async()=>{
  const g = game('shuge'), b = g.buttons[0];
  for(const k of ['lktalk','hopping','#lkGame:not([hidden])','#lkBook:not([hidden])','#lkPic','#sheet.open']){
    g.overlays.add(k); g.tick();
    assert.equal(b.hidden,true,k);
    assert.equal(await b.onclick(),false);
    g.overlays.delete(k); g.tick();
    assert.equal(b.hidden,false,k);
  }
  g.busy = true; g.tick();
  assert.equal(b.hidden,true);
  g.on = g.busy = false; g.tick();
  assert.equal(await b.onclick(),false);
  assert.equal(g.calls.length,0);
});

test('Mei and Xiao Zhan stay in frame across replies, then release the view',()=>{
  const T = require(path.join(root,'lib/three128a.js'));
  const a = src.indexOf('let tk=0,'), b = src.indexOf('/* ---------- 畫面',a);
  assert.ok(a>=0 && b>a);
  for(const aspect of [390/844, 360/800, 4/3, 16/9]){
    const camera = new T.PerspectiveCamera(55,aspect,.15,200);
    const pair = [{x:9.55,z:-7.89},{x:10.35,z:-8.91}];
    const H = {pair,face:pair[0]}, player = {pos:{x:6008,y:-8.79}};
    let clock = 0, talking = true;
    const context = {T,camera,id:'cloudlake',ox:6000,PI:Math.PI,UP:new T.Vector3(0,1,0),
      PICT:new Set(), me:()=>player, ground:()=>1.75, window:{LakeStory:{H}},
      performance:{now:()=>clock+=50},document:{body:{classList:{contains:()=>talking}}}};
    vm.runInNewContext('const {min,max,hypot}=Math;'+src.slice(a,b),context);
    for(let i=0;i<10;i++)context.talkView();
    const start = camera.position.clone();
    for(const speaker of [...pair,null]){
      H.face=speaker;
      assert.equal(context.talkView(),true);
      assert.ok(camera.position.distanceTo(start)<1e-5);
      for(const n of pair)for(const dx of [-.33,.33])for(const y of [1.75,3.22]){
        const q = new T.Vector3(6000+n.x, y, n.z+dx).project(camera);
        assert.ok(Math.abs(q.x)<1 && q.y<1 && q.y>-.62 && q.z<1, [aspect,q.toArray()]);
      }
    }
    H.pair=null; talking=false;
    for(let i=0;i<10;i++)context.talkView();
    assert.equal(context.talkView(),false);
  }
});
