// 船身和坑底的形狀，伺服器（src/desert.js）和頁面（public/three-maps/des/pit.js）各寫一份，這裡檢查兩份算出來一不一樣。node tools/desert/same.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'des-'));for(const f of['desert.js','desert-sites.js'])fs.copyFileSync(new URL('../../src/'+f,import.meta.url),path.join(dir,f));fs.writeFileSync(path.join(dir,'package.json'),'{"type":"module"}');
const S=await import(pathToFileURL(path.join(dir,'desert.js'))),src=fs.readFileSync(new URL('../../public/three-maps/des/pit.js',import.meta.url),'utf8');
const a=src.indexOf('const PIT=D.PIT='),b=src.indexOf('/* 挖得到的範圍'),D={};new Function('D','max','min','abs','hypot',src.slice(a,b))(D,Math.max,Math.min,Math.abs,Math.hypot);
let w=0,n=0;for(let x=-26;x<=26;x+=.5)for(let z=-32;z<=17;z+=.5){n++;w=Math.max(w,Math.abs(S.floorAt(x,z)-D.floorAt(x,z)),Math.abs(S.shell(x,z)-D.shell(x,z)))}
const arts=S.ARTS.map(q=>q.join()).join('|'),mine=[...src.matchAll(/(\w+):\['[^']+','[^']+',(-?[\d.]+),(-?[\d.]+),([\d.]+),\(\)/g)].map(m=>[m[1],+m[2],+m[3],+m[4]].join()).join('|');
const same=JSON.stringify(S.PIT)===JSON.stringify(D.PIT);console.log(n+' 個點，最大差 '+w.toExponential(1)+'；格子設定'+(same?'一樣':'不一樣')+'；埋的東西'+(arts===mine?'一樣（'+S.ARTS.length+' 個）':'不一樣\n'+arts+'\n'+mine));process.exit(w>1e-9||!same||arts!==mine?1:0)
