// 房子改造的伺服器規則測試：把 src/worker.js 裡 /houses、/house 那一段拿出來，用假的存檔跑一遍。
//   node tools/test/homes_server.mjs test    → 每一條印 ok 或 BAD
//   node tools/test/homes_server.mjs serve   → 開在 8799，給本機模擬器當伺服器（/__day1 快轉一天）
import fs from 'node:fs'; import http from 'node:http';
const s=fs.readFileSync(new URL('../../src/worker.js',import.meta.url),'utf8'); const a=s.indexOf('    if (url.pathname === "/houses" || url.pathname === "/house") {'), b=s.indexOf('    if (url.pathname === "/save" ||'); const body=s.split('\n').filter(l=>/^const (SIGN_BAD|signBad) = /.test(l)).join('\n')+'\n'+s.slice(a,b);
const clean=(v,n)=>String(v||'').replace(/[<>&"]/g,'').slice(0,n);
export const store=new Map(); const ctx={storage:{get:async k=>{const v=store.get(k);return v===undefined?undefined:structuredClone(v)},put:async(k,v)=>{store.set(k,structuredClone(v))},delete:async k=>store.delete(k)}};
let shift=0; const D={now:()=>Date.now()+shift}; const json=o=>new Response(JSON.stringify(o),{headers:{'content-type':'application/json'}});
const F=new (Object.getPrototypeOf(async function(){}).constructor)('url','req','json','clean','Date','crypto',body.replace(/now - \(this\.lastHouse\.get\(uid\) \|\| 0\) < 1500/,'false')+'\nreturn json({ok:false,fell:1});');
const self={ctx};
export async function call(uid,path,b){ const url=new URL('http://x'+path); const req=new Request(url,b?{method:'POST',headers:{'x-uid':uid},body:JSON.stringify(b)}:{headers:{'x-uid':uid}}); return (await F.call(self,url,req,json,clean,D,{randomUUID:()=>'u'})).json(); }
export const day=n=>{shift+=n*864e5;}; export const setShift=n=>{shift=n};
if(process.argv[2]==='test'){
 const eq=(n,x,y)=>{const ok=JSON.stringify(x)===JSON.stringify(y);console.log(ok?'ok  ':'BAD ',n,ok?'':JSON.stringify(x)+' ≠ '+JSON.stringify(y));};
 const U='aa',V='bb',W='cc';for(const u of [U,V,W])store.set('F:'+u,{at:D.now()+90*864e5});
 let r=await call(U,'/house',{op:'buy',l:8,n:'甲',pub:true,t:0});eq('買小房子',[r.ok,r.ln],[true,null]);
 r=await call(V,'/house',{op:'buy',l:8,n:'乙',t:0});eq('別人不能買',r.taken,true);
 r=await call(U,'/house',{op:'tier',t:2,ln:40000});eq('貸款擴建',[r.ok,r.ln.l,r.ln.f],[true,40000,0]);
 r=await call(U,'/house',{op:'tier',t:2,ln:5});eq('有貸款不能再貸',r.noloan,true);
 r=await call(U,'/house',{op:'pay',a:1000});eq('還 1000',r.ln.l,39000);
 r=await call(U,'/house',{op:'look',c:'H3'+'0'.repeat(81)});eq('存外觀',r.ok,true);r=await call(U,'/house',{op:'look',c:'H4'+'0'.repeat(97)});eq('存新版外觀',r.ok,true);r=await call(U,'/house',{op:'look',c:'<script>'});eq('壞代碼不收',r.ok,false);
 {const C='H4'+'0'.repeat(87),n4=t=>[...t].map(c=>c.codePointAt(0).toString(36).padStart(4,'0')).join('');for(const [t,c,ok] of [['匾額三個字',C+'~0q'+n4('林家園'),true],['招牌四個字換色',C+'~1s'+n4('阿嬤麵店')+'0'.repeat(5)+'zzzzz'+'0'.repeat(5),true],['不雅字不收',C+'~0q'+n4('幹你娘'),false],['長度不對不收',C+'~0q'+n4('林家'),false]]){r=await call(U,'/house',{op:'look',c});eq(t,r.ok,ok);}r=await call(U,'/house',{op:'look',c:'H3'+'0'.repeat(81)});}
 r=await call(V,'/houses');eq('別人看得到大小和外觀、看不到貸款',[r.list[0].t,!!r.list[0].c,'ln' in r.list[0],r.list[0].mine],[2,true,false,false]);const ck=r.ck;r=await call(V,'/houses?ck='+ck);eq('沒變就不重送外觀',[r.same,'c' in r.list[0]],[true,false]);
 r=await call(V,'/house',{op:'buy',l:1003,n:'乙',t:1,ln:27000});eq('貸款買套房',[r.ok,r.ln.f],[true,-1]);
 day(29);r=await call(U,'/houses');eq('29 天還在',[r.list.length,r.def,r.sold],[2,null,null]);
 day(1.1);r=await call(U,'/houses');eq('擴建沒還清退回小房子',[r.list.find(x=>x.mine).t,r.def.t,r.def.ln,r.nl>0],[0,0,39000,true]);
 r=await call(U,'/house',{op:'tier',t:1,ln:20000});eq('30 天內不能再貸',r.noloan,true);r=await call(U,'/house',{op:'tier',t:1});eq('付現可以',r.ok,true);
 r=await call(V,'/houses');eq('買房沒還清被抵押',[r.list.some(x=>x.mine),r.sold.fc,r.sold.ln],[false,1,27000]);await call(V,'/house',{op:'soldAck'});r=await call(V,'/houses');eq('知道了就不再說',r.sold,null);
 r=await call(U,'/house',{op:'defAck'});r=await call(U,'/houses');eq('退回通知收掉',r.def,null);
 day(31);r=await call(U,'/house',{op:'tier',t:2,ln:20000});eq('30 天後可以再貸',[r.ok,r.ln.f],[true,1]);r=await call(U,'/house',{op:'tier',t:0});eq('縮小後 from 也跟著',r.ln.f,0);r=await call(U,'/house',{op:'pay',a:20000});eq('還清',r.ln,null);
 store.set('HS',{...store.get('HS'),5:{u:W,n:'丙',pub:true,at:D.now()-8*864e5,up:1,ln:{s:9,l:7,d:D.now()+864e5,f:0}}});store.set('F:'+W,{at:D.now()-8*864e5});store.set('HSW',0);r=await call(W,'/houses');eq('七天沒上線讓出，附欠款',[r.sold.up,r.sold.ln,r.list.some(x=>x.l===5)],[1,7,false]);
 r=await call(U,'/house',{op:'sell'});eq('賣掉',r.ok,true);
 process.exit();
}
if(process.argv[2]==='serve') http.createServer(async(q,o)=>{ let d='';for await(const c of q)d+=c; if(q.url.startsWith('/__day')){day(+q.url.slice(6));o.end('ok');return;} if(q.url.startsWith('/__f')){store.set('F:e',{at:D.now()});o.end('ok');return;} const r=await call(q.headers['x-uid']||'me',q.url,q.method==='POST'?JSON.parse(d||'{}'):null); o.setHeader('content-type','application/json');o.end(JSON.stringify(r)); }).listen(8799);
