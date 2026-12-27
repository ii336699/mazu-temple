'use strict'
// node tools/test/unit/head2.test.cjs   頭型（look[18]）：存檔代碼的最後一段、頭的檔案
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'../../..'),h=fs.readFileSync(path.join(root,'public/index.html'),'utf8')
const line=a=>{const i=h.indexOf(a);assert(i>=0,a);return h.slice(i,h.indexOf('\n',i))}
// 寫和讀的最後幾行原封不動拿出來跑
const W=line('  if(me.look[15]>0){ put(1,1);')+'\n'+line('  { const own=bag.lf&&bag.lf.own||{}, extra=')
const R=line('  if(p<bits.length&&get(1)){ look[15]=get(7);')+'\n'+line('  const ex18=')+'\n'+line('  if(ex18&&get(1))')+'\n'+line('  if(p<bits.length&&get(1)) look[18]=')
const old=line('  if(p<bits.length&&get(1)){ look[15]=get(7);')+'\n'+line('  if(ex18&&get(1))').replace('if(ex18&&','if(p+18<=bits.length&&')
const enc=new Function('me','bag','pre','const bits=[]; const put=(v,n)=>{ v=Math.max(0,Math.min((2**n)-1,v|0)); for(let i=n-1;i>=0;i--) bits.push((v/2**i|0)&1); }; for(let i=0;i<pre;i++) bits.push(1);'+W+';while(bits.length%8) bits.push(0); return bits')
const dec=src=>new Function('bits','p','const HEADS=["a","b"],look=Array(18).fill(0),life={own:{}}; const get=n=>{ let v=0; for(let i=0;i<n;i++) v=v*2+(bits[p++]||0); return v; };'+src+';return {look,own:life.own}')
const now=dec(R),was=dec(old)
for(let pre=0;pre<8;pre++)for(const dye of [[0,0,0],[73-1,20,40],[1,0,0]])for(const own of [{},{e1:1<<28},{e2:32767},{e1:(3<<28)|5,e2:9}])for(const head of [0,1]){
  const look=Array(19).fill(0);look[15]=dye[0];look[16]=dye[1];look[17]=dye[2];look[18]=head
  const b=enc({look},{lf:{own}},pre),a=now(b.slice(),pre),o=was(b.slice(),pre)
  assert.deepEqual([a.look[15],a.look[16],a.look[17],a.look[18]|0],[...dye,head],JSON.stringify([pre,dye,own,head]))
  assert.equal((a.own.e1|0)>>>28&3,(own.e1|0)>>>28&3);assert.equal((a.own.e2|0)&32767,(own.e2|0)&32767)
  // 還沒更新的頁面讀新的代碼：髮色和買過的東西都還在
  assert.deepEqual([o.look[15],o.look[16],o.look[17]],dye);assert.equal((o.own.e2|0)&32767,(own.e2|0)&32767)
  // 圓頭的代碼跟以前一模一樣長
  if(!head){const b2=enc({look:look.slice(0,18)},{lf:{own}},pre);assert.deepEqual(b,b2)}
}
// 頭的檔案：兩份、都有臉的貼圖座標和深淺；自己那份面數跟主委給的一樣
const g=fs.readFileSync(path.join(root,'public/head-v2.glb')),n=g.readUInt32LE(12),j=JSON.parse(g.slice(20,20+n))
assert.deepEqual(j.meshes.map(m=>m.name),['hi','lo'])
const tri=j.meshes.map(m=>j.accessors[m.primitives[0].indices].count/3);assert.equal(tri[0],4032);assert(tri[1]<1300)
for(const m of j.meshes)for(const k of ['POSITION','NORMAL','TEXCOORD_0','COLOR_0'])assert(k in m.primitives[0].attributes)
console.log('head ok')
