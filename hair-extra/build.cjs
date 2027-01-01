'use strict'
// Final, main-only production step. Work on the assembled client and Worker.
const fs=require('node:fs'), vm=require('node:vm')
if(process.env.CF_WORKERS_BRANCH && process.env.CF_WORKERS_BRANCH!=='main') process.exit(0)
const file='public/index.html',server='src/worker.js', names=require('./names.json')
const h=fs.readFileSync(file,'utf8'), w=fs.readFileSync(server,'utf8')
if(h.includes('/* hair-extra:client-1 */')&&w.includes('/* hair-extra:server-1 */'))process.exit(0)
if(!h.includes('/* ny27:client-v1 */')||!w.includes('/* ny27:server-v1 */'))throw Error('Build after ny27')
if(names.length!==22||new Set(names).size!==names.length)throw Error('Expected M01..12, F01..10')
for(const [k,slots] of [[0,'01245'],[1,'01235']]){
  const b=fs.readFileSync('public/hair3-'+k+'.glb')
  const doc=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  const actual=doc.nodes.filter(n=>n.mesh!=null).map(n=>n.name).sort().join('')
  if(actual!==[...slots].map(i=>'h'+i).join(''))throw Error('Check A/B slots '+k)
}
for(let i=0;i<names.length;i++){
  if(!names[i].startsWith((i<12?'M':'F')+String(i%12+1).padStart(2,'0')+' '))throw Error('Keep hair ID '+(i+64))
  if(i%6)continue
  const b=fs.readFileSync('public/hair3-'+(3+i/6)+'.glb'), d=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  const size=Math.min(6,names.length-i)
  if(b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(8)!==b.length||d.nodes.length!==size)throw Error('Bad hair pack '+i)
  for(let j=0;j<size;j++){
    const n=d.nodes.find(v=>v.name==='h'+j),p=d.meshes[n.mesh].primitives[0]
    if(n.matrix||n.scale||n.rotation||n.translation||p.attributes.COLOR_0==null||p.attributes.NORMAL==null||d.accessors[p.indices].count<3)throw Error('Unfitted hair '+(64+i+j))
  }
}
const html=require('./client.cjs')(h,names), worker=require('./worker.cjs')(w,names.length)
for(const [,s] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(s)
new vm.Script(worker.replace(/^import .*$/gm,'').replace('export default {','const __builtWorker={').replaceAll('export class ','class '))
fs.writeFileSync(file,html)
fs.writeFileSync(server,worker)
console.log('Hair · 64–85 · A4 and B5 retired, chair grants enabled')

// Final main-only pass over the assembled wardrobe and its server grants.
require('../fortune16/build.cjs')
