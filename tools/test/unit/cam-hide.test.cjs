/* 1/2 13:06 主委「視角穿模了 而且下面會出現灰色破圖」：擋住的房子整間不畫；近裁切面不可以切到畫面底下的地板 */
const fs=require('fs'),path=require('path'),assert=require('assert');const s=fs.readFileSync(path.join(__dirname,'../../../public/index.html'),'utf8');
const a=s.indexOf('function camFloor(d,pp)'),b=s.indexOf('\n',a);assert(a>0);const camFloor=new Function('camera',s.slice(a,b)+'return camFloor')({fov:55});
/* 照遊戲的鏡頭算：畫面最底下那條線碰到地面的深度，一定要比近裁切面遠 */
for(let d=2.4;d<=13;d+=.2)for(const p of [.06,.3,.6,1,1.2]){const k=Math.max(0,Math.min(1,(d-1.3)/2.4)),cy=1+Math.sin(p)*d,cx=Math.cos(p)*d,ty=1.15+.75*k,tx=-3.5*k,A=Math.atan2(cy-ty,cx-tx),B=A+27.5*Math.PI/180;if(B<=.05)continue;const deep=cy/Math.sin(B)*Math.cos(27.5*Math.PI/180);assert(camFloor(d,p)<deep,`露底 d=${d} p=${p}`)}
assert(/1073741824===n\.layers\.mask\)&&\(n\.isMesh/.test(fs.readFileSync(path.join(__dirname,'../../../public/lib/three128a.js'),'utf8')),'不畫的房子影子要留著');
for(const f of ['camHide','camShow','camSplit','camMall','camBldOf'])assert(s.includes('function '+f+'('),f);
console.log('鏡頭：整間不畫、不露底 OK');
