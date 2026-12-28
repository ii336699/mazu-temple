// 人物顏色 (12/28 11:50)：臉是畫出來的圖，手腳耳朵是直接上色，要用換算過的 SKINL；遠處人群的深紫色只在畫小鎮時才開。
const s=require('fs').readFileSync(require('path').join(__dirname,'../../../public/index.html'),'utf8'),bad=[];
if(/(?:\bmat|plush)\((?:\w+,)?SKIN\[/.test(s)) bad.push('3D 的皮膚用了 SKIN（要用 SKINL，不然手腳比臉白）');
if(!/amt:\{value:0\}/.test(s)) bad.push('FARCROWD.amt 平常要是 0（不然小遊戲、家裡的手和頭飾會變深紫色）');
if(!/o\.userData\.seats\|\|pickables\.includes\(o\)/.test(s)) bad.push('instSetup 會把跪墊切開（手機版點不到跪墊）');
if(bad.length){ console.error(bad.join('\n')); process.exit(1); } console.log('people colour ok');
