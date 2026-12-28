'use strict'
// node tools/test/unit/code55.test.cjs <組裝好的 index.html>   存檔代碼的尾巴：自訂衣服顏色＋髮色＋新眼睛嘴巴＋頭型，任何組合都要讀得回來（chk.sh 會跑）
const fs=require('node:fs'),assert=require('node:assert/strict'),h=fs.readFileSync(process.argv[2],'utf8')
const cut=(a,b,from=0)=>{const i=h.indexOf(a,from),j=h.indexOf(b,i);assert(i>=0&&j>i,a);return h.slice(i,j)}
const W=cut('const at55=bits.length;','const bytes=[];'),k=h.indexOf('const n55=bits.length-p'),R=h.slice(k,h.indexOf('  return {look,',k)).replace(/^([^\n]*?look\[14\]=16\+get\(24\);)[^\n]*/,'$1')
const Dye55={custom:v=>v>=16}
const enc=new Function('Dye55','me','bag','pre','const bits=[]; const put=(v,n)=>{ v=Math.max(0,Math.min((2**n)-1,v|0)); for(let i=n-1;i>=0;i--) bits.push((v/2**i|0)&1); }; for(let i=0;i<pre;i++) bits.push(1);'+W+';return bits').bind(null,Dye55)
const dec=new Function('bits','p','const HEADS=["a","b"],look=Array(18).fill(0),life={own:{}}; const get=n=>{ let v=0; for(let i=0;i<n;i++) v=v*2+(bits[p++]||0); return v; };'+R+';return {look,own:life.own}')
let n=0
for(let pre=0;pre<8;pre++)for(const c of [0,16,16+0x123456,16+0xffffff])for(const dye of [[0,0,0],[30,18,20],[1,0,0],[72,20,40]])for(const own of [{},{e1:1<<28},{e2:32767},{e2:1}])for(const head of [0,1]){
  const look=Array(19).fill(0);look[14]=c;look[15]=dye[0];look[16]=dye[1];look[17]=dye[2];look[18]=head
  const r=dec(enc({look},{lf:{own}},pre),pre);n++
  assert.deepEqual([r.look[14],r.look[15],r.look[16],r.look[17],r.look[18]|0,(r.own.e2|0)&32767,(r.own.e1|0)>>>28&3],[c,...dye,head,(own.e2|0)&32767,(own.e1|0)>>>28&3],JSON.stringify([pre,c,dye,own,head]))
}
console.log('code55 ok',n)
