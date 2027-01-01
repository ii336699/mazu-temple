'use strict'
// Final, main-only production step. Work on the assembled client and Worker.
const fs=require('node:fs'), vm=require('node:vm')
if(process.env.CF_WORKERS_BRANCH && process.env.CF_WORKERS_BRANCH!=='main') process.exit(0)
const file='public/index.html',server='src/worker.js', names=require('./names.json')
const h=fs.readFileSync(file,'utf8'), w=fs.readFileSync(server,'utf8')
if(h.includes('/* hair-extra:client-1 */')&&w.includes('/* hair-extra:server-1 */'))process.exit(0)
if(!h.includes('/* ny27:client-v1 */')||!w.includes('/* ny27:server-v1 */'))throw Error('Build after ny27')
// 號碼會寫進玩家的存檔，發出去就不能改。64–85、88–99：主委送的。86、87：永遠空著。
// 100–111：留給主委下一批（把 names.json 的 null 換成名字，模型放 hair3-9、hair3-10）。112、113：Annie 做的兩款。
if(names.length!==50||names[22]!==null||names[23]!==null||names.slice(0,36).filter(Boolean).length!==34||
   names[48]!=='山茶雙髻'||names[49]!=='晴子的小髮捲'||new Set(names.filter(Boolean)).size!==names.filter(Boolean).length)
  throw Error('Expected #64–85, #88–99, Annie #112 and #113, with #86 and #87 retired')
for(const [k,slots] of [[0,'01245'],[1,'01235']]){
  const b=fs.readFileSync('public/hair3-'+k+'.glb')
  const doc=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  const actual=doc.nodes.filter(n=>n.mesh!=null).map(n=>n.name).sort().join('')
  if(actual!==[...slots].map(i=>'h'+i).join(''))throw Error('Check A/B slots '+k)
}
for(let i=0;i<names.length;i++){
  if(names[i]===null)continue
  if(i<36){
    const label=i<24?(i<12?'M':'F')+String(i%12+1).padStart(2,'0'):(i<30?'M':'F')+(25+i%6)
    if(!names[i].startsWith(label+' '))throw Error('Keep hair ID '+(i+64))
  }
  if(i%6)continue
  const b=fs.readFileSync('public/hair3-'+(3+i/6)+'.glb'), d=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  const size=names.slice(i,i+6).filter(Boolean).length
  if(b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(8)!==b.length||d.nodes.length!==size)throw Error('Bad hair pack '+i)
  for(let j=0;j<size;j++){
    const n=d.nodes.find(v=>v.name==='h'+j),p=d.meshes[n.mesh].primitives[0]
    if(n.matrix||n.scale||n.rotation||n.translation||p.attributes.COLOR_0==null||p.attributes.NORMAL==null||d.accessors[p.indices].count<3)throw Error('Unfitted hair '+(64+i+j))
  }
}
const html=require('./client.cjs')(h,names), worker=require('./worker.cjs')(w,names)
for(const [,s] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(s)
new vm.Script(worker.replace(/^import .*$/gm,'').replace('export default {','const __builtWorker={').replaceAll('export class ','class '))
fs.writeFileSync(file,html)
fs.writeFileSync(server,worker)
console.log('Hair · 64–85, 88–99, 112–113 · four retired IDs, chair grants enabled')

// Final main-only pass over the assembled wardrobe and its server grants.
require('../fortune16/build.cjs')
