'use strict';
// 一番賞測試：node tools/test/ichi/server.cjs [port] → 真的 src/worker.js（存檔放記憶體）＋一個假遊戲頁。不連任何正式資料。
//             node tools/test/ichi/server.cjs check  → 只測伺服器規則
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../../..'),KEY='local-test';
const flat=fs.readFileSync(process.env.WORKER||root+'/src/worker.js','utf8').replace(/^import .*;$/mg,'').replace('export default {','const worker={').replace(/export class/g,'class');
const {worker,Hall,Lobby}=new Function('DurableObject',flat+'\nreturn {worker,Hall,Lobby}')(class{constructor(c,e){this.ctx=c;this.env=e}});
const db=new Map(),storage={async get(k){return structuredClone(db.get(k))},async put(k,v){if(typeof k==='object')for(const i in k)db.set(i,structuredClone(k[i]));else db.set(k,structuredClone(v))},async transaction(fn){return fn(storage)},async delete(k){return db.delete(k)},async list({prefix}={}){return new Map([...db].filter(([k])=>k.startsWith(prefix||'')))}};
const env={ADMIN_KEY:KEY,HALL:{idFromName:x=>x,get:()=>({fetch:async()=>new Response('ok')})}},lobby=new Lobby({storage,getWebSockets:()=>[]},env);lobby.schedSeed=async()=>{};
env.LOBBY={idFromName:x=>x,get:()=>lobby};
const G='ABCDEF',id=c=>c.repeat(32),rid=()=>crypto.randomUUID().replace(/-/g,'');
async function call(u,body,{key='',host='x-mazu-temple.test'}={}){const r=await worker.fetch(new Request('https://'+host+'/ichi',{method:body?'POST':'GET',headers:{cookie:'mzu='+id(u),'x-key':key},body:body&&JSON.stringify(body)}),env);return r.json()}
const I=(t,k,n=1,x={})=>({t,k,n,nm:t+k,...x}),one=(...l)=>[{r:0,l}],
 PR={A:[{r:0,l:[I('acc','h_star')]},{r:1,l:[I('x','furn3'),I('x','furn4'),I('x','furn5')]}],B:[one(I('coins','',500))[0],one(I('x','hst2'))[0]],C:[one(I('dan','d1',2))[0],one(I('pk','ant',3,{c:'b'}))[0]],D:one(I('pk','bass',2,{c:'f',z:30}),I('gacha','',5)),E:one(I('item','fu')),F:one(I('coins','',100)),L:one(I('x','clo3'))};
async function check(){
 const live={host:'mazu-temple.test'},K={key:KEY},cfg={op:'save',D:14,E:30,last:1,pr:PR};
 assert.equal((await call('a')).none,1,'主委上架前什麼都沒有');
 assert.equal((await call('a',cfg)).ok,false,'沒有密碼不能上架');assert.equal((await call('a')).none,1);
 assert.equal((await call('a',{...cfg,pr:{...PR,B:[PR.B[0]]}},K)).why,'empty');assert.equal((await call('a',{...cfg,D:60,E:40},K)).why,'count');
 let v=await call('a',cfg,K);assert.equal(v.started,1);assert.deepEqual(v.px,{coin:10000,pearl:6,tok:80,max:20});assert.deepEqual(v.left,{A:2,B:2,C:2,D:14,E:30,F:50});assert(!JSON.stringify(v).includes('deck'));
 const S=()=>db.get('ichi2:1'),deck=S().deck,find=g=>[...deck].flatMap((x,i)=>x===g?[i+1]:[]);for(const [g,n] of Object.entries(v.cnt))assert.equal(find(g).length,n);
 const buy=(u,nos,o={})=>call(u,{op:'buy',s:1,nos,pay:'coin',cost:10000*nos.length,rid:rid(),name:u,...o});
 const A=find('A'),r=rid(),x=await buy('a',A,{rid:r});assert.deepEqual(x.slot.A,[0,0]);const w=x.got.map(q=>q.w);assert.equal(w[0][0].k,'h_star','第一個 A 是第一格');assert(/^furn[345]$/.test(w[1][0].k)&&w[1].length===1,'隨機只給一樣');
 const again=await buy('a',A,{rid:r});assert.deepEqual(again.got.map(q=>q.w),w,'重問拿到同一樣獎品');assert.equal(again.used,2);
 assert.equal((await buy('b',[A[0]])).why,'taken');assert.equal((await buy('b',find('B'),{cost:1})).why,'price');
 const f1=find('F')[0];assert.equal((await buy('b',[f1],{pay:'pearl',cost:6})).got[0].w[0].n,100);
 assert.equal((await buy('b',[find('F')[3]],{pay:'tok',cost:80})).got.length,1,'扭蛋幣');assert.equal((await buy('b',[find('F')[4]],{pay:'tok',cost:6})).why,'price');
 const c=find('C')[0],y=await buy('b',[c]);assert.equal(y.got[0].w[0].t,'dan');await call('b',{op:'open',s:1,nos:[c]});await call('b',{op:'open',s:1,nos:[c]});assert.equal(db.get('DN:'+id('b')).n.d1,2,'丹藥只放一次');
 const d=find('D')[0];assert.equal((await buy('b',[d])).got[0].w.length,2,'全部都給');
 const two=await Promise.all([buy('c',[find('F')[1]]),buy('d',[find('F')[1]])]);assert.equal(two.filter(q=>q.got).length,1,'同時買同一張只有一個人拿到');
 v=await call('d');assert.equal(v.t[f1-1],1);assert(!v.mine.some(m=>m.no===f1),'看不到別人還沒撕的內容');
 await call('d',{op:'open',s:1,nos:[f1]});assert.equal((await call('d')).t[f1-1],1,'不能撕別人的');await call('b',{op:'open',s:1,nos:[f1,'__proto__']});assert.equal((await call('d')).t[f1-1],'F');
 const g=await call('d');assert(g.pr);const r2=await worker.fetch(new Request('https://x.test/ichi?v='+g.rev,{headers:{cookie:'mzu='+id('d')}}),env).then(q=>q.json());assert(!r2.pr,'沒變就不重送獎品表');
 const PR2={...PR,F:one(I('coins','',777))};v=await call('a',{...cfg,pr:PR2,px:{coin:9,pearl:0,max:0}},K);assert.equal(v.s,1,'賣到一半儲存：不換季');assert(!v.started);assert.equal((await buy('b',[find('F')[5]],{pay:'pearl',cost:0})).why,'price');
 assert.equal((await buy('b',[find('F')[5]],{cost:9})).got[0].w[0].n,777,'馬上用新獎品');
 await call('a',{op:'off',off:1},K);assert.equal((await buy('b',[find('F')[6]],{cost:9})).why,'shut');await call('a',{op:'off',off:0},K);
 let z;for(let i=1;i<=100;i++)if(!(await call('e')).t[i-1])z=await buy('e',[i],{cost:9});assert.deepEqual(z.got.map(q=>q.g).at(-1),'L','抽走最後一張的人拿到最後賞');assert.equal(z.got.at(-1).w[0].k,'clo3');
 v=await call('e');assert(Object.values(v.left).every(n=>n===0));assert.equal((await call('a',{op:'log'},K)).list.length,101);
 v=await call('a',{...cfg,last:0},K);assert.equal(v.s,2);assert.equal(v.started,1,'抽完後儲存就上架新的一季');assert(v.t.every(q=>q===0));assert.equal(v.mine.length,2,'換季後，沒撕的還能撕');
 assert.equal((await buy('a',A,{rid:r})).got.length,2,'換季後補問舊的一筆');await call('a',{op:'open',s:1,nos:[A[0]]});
 await call('a',{...cfg,next:1},K);const mail=db.get('G:'+id('a'));assert.equal(mail.length,1,'兩季前沒撕的改用寄的，撕過的不寄');assert(/^furn/.test(mail[0].k));
 if(process.env.WORKER){ /* 組裝後的伺服器：主題家具、典藏、幻蟲真的有放進持有紀錄 */
  const E=[I('x','cozya1',2),I('x','couturec00'),I('x','prismhat'),I('x','silk1')];v=await call('a',{...cfg,next:1,last:0,pr:{...PR,A:[{r:0,l:E},{r:0,l:E}]}},K);const dk=db.get('ichi2:'+v.s).deck,aa=[...dk].flatMap((q,i)=>q==='A'?[i+1]:[]),u='9';
  for(const no of aa){await buy(u,[no],{s:v.s});await call(u,{op:'open',s:v.s,nos:[no]})}
  assert.equal(db.get('cozy:'+id(u)).cozya1,3,'主題家具照原本的上限 3 件');assert(db.get('couture:'+id(u)),'典藏');assert.equal(db.get('silk:'+id(u)),2);
  const gg=db.get('G:'+id(u));assert.equal(gg.filter(q=>q.k==='couturec00').length,1);assert.equal(gg.filter(q=>q.kind==='gacha'&&q.n===10).length,2,'重複的典藏換扭蛋幣');console.log('專屬獎品 OK') }
 console.log('一番賞伺服器 OK')}
if(process.argv[2]==='check')check().catch(e=>{console.error(e);process.exit(1)});
else http.createServer(async(q,s)=>{const u=new URL(q.url,'http://localhost');let b='';for await(const c of q)b+=c;
 if(u.pathname==='/ichi'){const r=await worker.fetch(new Request(u,{method:q.method,headers:q.headers,body:q.method==='POST'?b:undefined}),env);s.writeHead(r.status,{'content-type':'application/json','set-cookie':r.headers.get('set-cookie')||''});return s.end(await r.text())}
 const f=u.pathname==='/'?__dirname+'/page.html':path.join(root,'public',path.normalize(u.pathname));fs.readFile(f,(e,d)=>{s.writeHead(e?404:200,{'content-type':({'.html':'text/html; charset=utf-8','.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream'});s.end(d)})}).listen(+process.argv[2]||8791,'127.0.0.1');
