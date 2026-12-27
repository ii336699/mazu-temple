'use strict'
// node tools/test/unit/hairdye.test.cjs   自己調髮色：滑桿、存檔代碼、每一種髮型
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'../../..'),h=fs.readFileSync(path.join(root,'public/index.html'),'utf8'),T=require(path.join(root,'tools/test/sim/lib/three.min.js'))
const cut=(a,b)=>{const i=h.indexOf(a),j=h.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return h.slice(i,j)}
const HAIRC=new Function(cut('const HAIRC=','/* 自己調髮色')+';return HAIRC')()
const D=new Function('T','HAIRC',cut('const DYE_N=','const HAIR_PRESET_COLOR=')+';return {DYE_N,hairOwn,dyePaint,dyeSteps,hairCol,dyeGain,HAIR3_AVG}')(T,HAIRC)
const look=(v,c,...d)=>[0,v,c,3,7,1,0,0,1,0,1,0,0,0,0,...(d.length?d:[0,0,0])]
assert.equal(D.HAIR3_AVG.length,12)
// 沒調過：跟以前一模一樣
for(let c=0;c<HAIRC.length;c++){assert.equal(D.hairCol(look(9,c)),HAIRC[c]);assert.equal(D.dyeGain(look(50,c)),null)}
// 滑桿一開始停在這款頭髮自己的顏色，從那裡動一格不會突然變一個樣子
for(let v=1;v<58;v++)for(let c=0;c<HAIRC.length;c+=3){
  const l=look(v,c),[a,b,m]=D.dyeSteps(l);assert(a>=0&&a<72&&b>=0&&b<=20&&m>=0&&m<=40)
  const own=new T.Color(D.hairOwn(l)),p=D.dyePaint(a,b,m);for(const k of ['r','g','b'])assert(Math.abs(own[k]-p[k])<.07,'v'+v+' c'+c+' '+k+' '+own[k]+' '+p[k])
  assert.deepEqual(D.dyeSteps(look(v,c,a+1,b,m)),[a,b,m])
  const g=D.dyeGain(look(v,c,30,18,20));assert.equal(!!g,v===8||v>=46)
}
// 最暗、最亮
assert.equal(D.hairCol(look(7,0,1,20,0)),'rgb(0,0,0)');assert.equal(D.hairCol(look(7,0,1,20,40)),'rgb(255,255,255)')
// 造型的格子和代碼
assert.deepEqual(D.DYE_N,[73,21,41]);assert(h.includes('NOSES.length,12,...DYE_N,HEADS.length];'))
assert(h.includes('if(me.look[15]>0){ put(1,1); put(me.look[15],7); put(me.look[16],5); put(me.look[17],6); }'))
assert(h.includes('if(p<bits.length&&get(1)){ look[15]=get(7); look[16]=get(5); look[17]=get(6); }'))
assert(h.indexOf('put(me.look[15],7)')>h.lastIndexOf('put(me.look[14]'),'髮色寫在代碼最後面')
// 新地圖的調色：房間、商店、小遊戲本來就有，不能重複
assert(/#ifndef TONE_MAPPING\\n  if\(uLook>0\.\)/.test(h)&&h.includes('if(!MAPON||!m.userData.look'))
console.log('hair ok')
