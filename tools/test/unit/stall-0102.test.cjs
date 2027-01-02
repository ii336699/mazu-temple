/* 1/2 閃退紀錄：路拉直改成對半找，走出來的路每一段都要是通的；雪堆等路線格子；雲湖倒影不等材質 */
const fs=require('fs'),path=require('path'),assert=require('assert');const P=path.join(__dirname,'../../../public/'),s=fs.readFileSync(P+'index.html','utf8');
const a=s.indexOf('const out=[]; let ax=fx, az=fz, k=0; while(k<cells.length)'),b=s.indexOf('if(TW.walk(tx,tz)) out.push',a);assert(a>0&&b>a,'找不到路拉直那段');
const pull=new Function('cells','clear','fx','fz',s.slice(a,b)+'return out');
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let t=0;t<300;t++){const W=new Set();for(let i=0;i<120;i++)W.add((R()*30|0)+','+(R()*30|0));
 const cells=[];let x=0,z=0;W.delete('0,0');for(let i=0;i<5+R()*130;i++){const d=[[1,0],[0,1],[-1,0],[0,-1]][R()*4|0],n=[x+d[0],z+d[1]];if(Math.min(...n)<0||Math.max(...n)>29||W.has(n+''))continue;[x,z]=n;cells.push(n)}
 if(!cells.length)continue;let calls=0;const clear=(p,q,r,u)=>{calls++;const n=Math.ceil(Math.hypot(r-p,u-q)*5)||1;for(let i=0;i<=n;i++)if(W.has(Math.round(p+(r-p)*i/n)+','+Math.round(q+(u-q)*i/n)))return false;return true};
 const o=pull(cells,clear,0,0);assert(calls<=o.length*7,'每一段最多試 7 次');assert.deepEqual(o[o.length-1],cells[cells.length-1]);
 let p=[0,0],k=-1;for(const c of o){const i=cells.indexOf(c);assert(i>k);assert(i===k+1||clear(p[0],p[1],c[0],c[1]),'這一段穿過牆');p=c;k=i}}
assert(/SNW\.day!==today\(\)&&!gw/.test(s)&&/TOWNX\.gridSt\(\), gw=/.test(s),'雪堆要等路線格子');
const L=fs.readFileSync(P+'three-maps/cloudlake.js','utf8'),i=L.indexOf('renderer.render(scene,mirrorCamera)');assert(/m\.upd=1;try\{$/.test(L.slice(0,i)),'雲湖倒影要在背景準備材質');
console.log('卡頓修正 OK');
