// The new banks are scenery only. Test the edges of the town and the
// legacy map without a browser, WebGL context or a saved character.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),test=require('node:test');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const src=fs.readFileSync(path.join(root,'v35/yunhu-trail.js'),'utf8');
for(const edge of [-108,-104])for(const phone of [false,true]){
  test('Yunhu west pass '+edge+' '+(phone?'phone':'desktop'),()=>{
    const window={MZ_PHONE:phone};
    vm.runInNewContext(src,{window});
    const pass=window.MZ_YUNHU_TRAIL;
    // Approximate the local rise of the western meadow through the pass.
    const ground=(x,z)=>.62-.002*(z+180);
    const bank=pass.banks(ground,edge);
    assert.ok(bank.grid.every(Number.isFinite));
    for(let t=-40;t<=24;t+=.25){
      const z=pass.z+t,y=ground(edge,z);
      if(Math.abs(z-pass.center(edge))>4)
        assert.ok(bank.height(edge,z)>y,'cover cut at '+z);
    }
    for(const t of [-39,-30,-22,-17,-11,-7,7,11,17,22,24]){
      const z=pass.z+t,y=ground(edge,z);
      assert.ok(bank.height(edge+5,z)<y,'inside edge sinks under grass');
      assert.ok(bank.height(edge-9,z)>y+1,'raised slope');
      assert.ok(bank.height(edge-33,z)<y,'far edge is buried');
    }
    for(let i=0;i<=300;i++){
      const x=-92-i/10,z=pass.center(x);
      assert.ok(pass.walk(x,z));
      if(x>edge-bank.first)continue;
      const k=Math.max(0,Math.min(1,(-x-101)/16.8));
      const base=ground(x,z),lane=base+(pass.y-base)*k*k*(3-2*k);
      for(const dz of [-1.5,0,1.5]){
        if(pass.walk(x,z+dz))assert.ok(bank.height(x,z+dz)<lane-.15,'path stays above the bank');
      }
    }
    const check=(x,z,s,y)=>{
      assert.ok(Number.isFinite(y)&&s>0&&x<edge);
      assert.ok(!pass.walk(x,z)&&!pass.atEdge(x,z));
      assert.ok(Math.abs(z-pass.z)>4.5);
    };
    bank.plant(check,check);
    assert.ok(pass.walk(pass.x+3.8,pass.z),'return spot');
  });
}
