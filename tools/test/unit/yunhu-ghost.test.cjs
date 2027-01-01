/* 西山有鬼：霧沒散走不過去、台詞不能先講到影子、茶杯交接的接點還在。node tools/test/unit/yunhu-ghost.test.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const R=path.join(__dirname,'../../../public'),read=f=>fs.readFileSync(path.join(R,f),'utf8');
const ctx=vm.createContext({window:{MZ_YUNHU_ON:1},Math});
vm.runInContext(read('v35/yunhu-trail.js'),ctx);
const t=ctx.window.MZ_YUNHU_TRAIL,can=x=>t.walk(x,t.center(x));
assert.equal(t.shut,true);assert.equal(t.hide,true);
for(const x of [-93,-98,-103.5])assert(can(x),'霧前面要走得到 '+x);
for(const x of [-104.5,-110,-120])assert(!can(x),'霧裡不能走 '+x);
t.shut=false;for(const x of [-93,-104.5,-110,-120])assert(can(x),'霧散後要走得到 '+x);
const html=read('index.html'),a=html.indexOf('const GHOST=(()=>{'),b=html.indexOf('L.ghostLead=',a);assert(a>0&&b>a);
const code=html.slice(a,b);
assert(!code.includes('影'),'任務台詞不能提到影子');
assert.match(code,/EDGE=-104/);assert.match(read('v35/yunhu-mist.js'),/EDGE=-104/);
assert.match(code,/cap61_antler/);assert(fs.existsSync(path.join(R,'v35/yunhu-mist.jpg')));
assert.match(read('three-maps/lake.js'),/MZ_YGCUP\?\.\(1\)/);
const off=vm.createContext({window:{},Math});vm.runInContext(read('v35/yunhu-trail.js'),off);assert.equal(off.window.MZ_YUNHU_TRAIL.shut,false);
console.log('PASS 西山有鬼：霧擋路、霧散能走、台詞沒有破梗、茶杯接點');
