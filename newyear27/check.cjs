'use strict'
// Local fixtures. No production storage access or calls to a running game.
const fs=require('node:fs'), assert=require('node:assert/strict')
const h=fs.readFileSync('public/index.html','utf8'),w=fs.readFileSync('src/worker.js','utf8')
function between(s,a,b){const l=s.indexOf(a),r=s.indexOf(b,l);assert(l>=0&&r>l,a);return s.slice(l,r)}
const {C,P}=new Function(between(h,'const CoutureGift=(()=>{','STYLES.push("霜蝶流霞");')+';return {C:CoutureGift,P:PrismGift}')()
const ids=['hb_ny27','ny27noir','ny27red','ny27lamp']
const a={owned:{}},acc={}
C.register(acc)
assert.equal(acc.hb_ny27.name,'星願小羊 2027')
assert(!Object.keys(acc).includes('hb_ny27'))
assert(C.known('ny27pack')&&!C.has('ny27pack'))
assert(!C.ownsStyle(89)&&!C.ownsStyle(90))
assert(C.fixed(88)&&C.fixed(89)&&C.fixed(90)&&!C.fixed(91))
for(const id of ids)assert(fs.existsSync('public'+C.icon(id)))
C.receive(ids)
assert(C.has('ny27pack')&&P.has('ny27pack')&&C.ownsStyle(89)&&C.ownsStyle(90))
assert.deepEqual(C.cats[0][2]().map(([id])=>id),ids)
assert.equal(C.name("ny27lamp"),"火樹銀花煙火燈")
assert.equal(C.nyCard().match(/<img/g).length,4)
C.own(a);assert.deepEqual(a.owned,{hb_ny27:1})
a.head='hb_ny27';C.receive([],true);C.own(a);assert.equal(a.head,0)
assert.equal(P.outfit([0,1,2,89])[3],3)
const {save,check,bit}=new Function(between(w,'const COUTURE_ROWS=', '// The chair\'s page asks once')+';return {save:coutureSave,check:couturePresence,bit:coutureBits}')()
const fixture=()=>({me:{look:[1,2,3,90]},bag:{acc:{head:ids[0],owned:{}},room:{it:[[505],[506],[506]],prev:[[506],[504]],inv:{506:5,505:1}}}})
for(const owns of [true,false]){
 const r=fixture();save(r,owns?ids:[])
 assert.equal(r.me.look[3],owns?90:3)
 assert.equal(r.bag.acc.head,owns?ids[0]:0)
 assert.deepEqual(r.bag.room.it,owns?[[505],[506]]:[[505]])
 assert.deepEqual(r.bag.room.prev,owns?[[506],[504]]:[[504]])
 assert.equal(r.bag.room.inv[506],owns?1:undefined)
 assert.equal(r.bag.room.inv[505],1)
}
const test=async()=>{
 for(const owns of [true,false]){
  const p={l:[0,1,2,89],eq:[ids[0],0,0,0,0]}
  await check({}, {coutureBits:owns?ids.reduce((s,id)=>s+bit.get(id),0):0},p)
  assert.equal(p.l[3],owns?89:3);assert.equal(p.eq[0],owns?ids[0]:0)
 }
 console.log('NY27 UI inventory, card, style, room save and presence passed')
}
test().catch(e=>{console.error(e);process.exitCode=1})
