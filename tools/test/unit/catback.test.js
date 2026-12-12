const fs=require('fs'); const s=fs.readFileSync(require('path').join(__dirname,'../../../src/worker.js'),'utf8');
const a=s.indexOf('const catListOf'), b=s.indexOf('const histOf');
eval(s.slice(a,b).replace(/const /g,'var '));
const assert=require('assert'); const now=Date.UTC(2026,11,12,4,0); const day=Math.floor((now+8*3600e3)/864e5);
// 1 new-format old save, current has one other cat
let old={cat:{pets:[{sd:11,nm:"五花肉",lf:100},{sd:22,nm:"小黑"}]}}, cur={cat:{s:[{sd:11},{sd:5}],pets:[{sd:22,nm:"小黑",lf:day}]}};
let p=catOfSave(old,"11"); assert.equal(p.nm,"五花肉"); assert.ok(catPutBack(cur,p,now));
assert.deepEqual(cur.cat.pets.map(x=>x.sd),[22,11]); assert.equal(cur.cat.pets[1].lf,day); assert.equal(cur.cat.pets[1].away,false); assert.deepEqual(cur.cat.s.map(x=>x.sd),[5]);
// 2 same cat already there but ran away -> replaced, not doubled
cur={cat:{s:[],pets:[{sd:11,nm:"五花肉",away:true,lf:1}]}}; assert.ok(catPutBack(cur,catOfSave(old,11),now)); assert.equal(cur.cat.pets.length,1); assert.equal(cur.cat.pets[0].away,false);
// 3 already three cats
cur={cat:{s:[],pets:[{sd:1},{sd:2},{sd:3}]}}; assert.equal(catPutBack(cur,catOfSave(old,11),now),false); assert.equal(cur.cat.pets.length,3);
// 4 old-format save (.pet) and no sd given
assert.equal(catOfSave({cat:{s:[],pet:{sd:9,nm:"舊貓"}}},"").nm,"舊貓"); assert.equal(catOfSave({cat:{pets:[]}},""),null); assert.equal(catOfSave(null,""),null);
// 5 current save with no cat at all / old .pet left in current save
cur={}; assert.ok(catPutBack(cur,{sd:9,nm:"舊貓"},now)); assert.deepEqual(cur.cat.pets.map(x=>x.nm),["舊貓"]);
cur={cat:{s:[],pet:{sd:4,nm:"甲"}}}; assert.ok(catPutBack(cur,{sd:9,nm:"舊貓"},now)); assert.deepEqual(cur.cat.pets.map(x=>x.nm),["甲","舊貓"]); assert.ok(!("pet" in cur.cat));
// 6 JSON round trip keeps pets
assert.equal(JSON.parse(JSON.stringify(cur)).cat.pets.length,2);
console.log("server cat tests: all passed, day",day);
