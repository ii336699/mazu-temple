'use strict';
// 一番賞測試：node tools/test/ichi/server.cjs [port] → 真的 src/worker.js（存檔放記憶體）＋一個假遊戲頁。不連任何正式資料。
//             node tools/test/ichi/server.cjs check  → 只測伺服器規則
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../../..'),KEY='local-test';
const flat=fs.readFileSync(root+'/src/worker.js','utf8').replace(/^import .*;$/mg,'').replace('export default {','const worker={').replace(/export class/g,'class');
const {worker,Hall,Lobby}=new Function('DurableObject',flat+'\nreturn {worker,Hall,Lobby}')(class{constructor(c,e){this.ctx=c;this.env=e}});
const db=new Map(),storage={async get(k){return structuredClone(db.get(k))},async put(k,v){if(typeof k==='object')for(const i in k)db.set(i,structuredClone(k[i]));else db.set(k,structuredClone(v))},async delete(k){return db.delete(k)},async list({prefix}={}){return new Map([...db].filter(([k])=>k.startsWith(prefix||'')))}};
const env={ADMIN_KEY:KEY,HALL:{idFromName:x=>x,get:()=>({fetch:async()=>new Response('ok')})}},lobby=new Lobby({storage,getWebSockets:()=>[]},env);lobby.schedSeed=async()=>{};
env.LOBBY={idFromName:x=>x,get:()=>lobby};
const G='ABCDEF',id=c=>c.repeat(32),rid=()=>crypto.randomUUID().replace(/-/g,'');
async function call(u,body,{key='',host='x-mazu-temple.test'}={}){const r=await worker.fetch(new Request('https://'+host+'/ichi',{method:body?'POST':'GET',headers:{cookie:'mzu='+id(u),'x-key':key},body:body&&JSON.stringify(body)}),env);return r.json()}
async function check(){
 const live={host:'mazu-temple.test'};assert.equal((await call('a',null,live)).none,1,'正式站不會自己開季');
 assert.equal((await call('a',{op:'new'},live)).ok,false,'沒有密碼不能開季');
 let v=await call('a');assert.equal(v.t.length,100);assert.deepEqual(v.left,{A:2,B:2,C:2,D:14,E:30,F:50});assert(!JSON.stringify(v).includes('deck'));
 const deck=db.get('ichi:1').deck;for(const [g,n] of Object.entries(v.cnt))assert.equal([...deck].filter(x=>x===g).length,n);
 const buy=(u,nos,o={})=>call(u,{op:'buy',s:1,nos,pay:'coin',cost:2000*nos.length,rid:rid(),name:u,...o});
 const r=rid(),x=await buy('a',[1,2,3],{rid:r});assert.deepEqual(x.got.map(q=>q.g).join(''),deck.slice(0,3));
 const again=await buy('a',[1,2,3],{rid:r});assert.equal(again.got.length,3);assert.equal(again.used,3,'同一筆送兩次只算一次');
 assert.equal((await buy('b',[3,4])).why,'taken');assert.equal((await call('b')).t[3],0,'有一張被抽走就整筆不買');
 assert.equal((await buy('b',[4],{cost:1})).why,'price');assert.equal((await buy('b',[4],{pay:'pearl',cost:5})).got.length,1);
 const two=await Promise.all([buy('c',[50]),buy('d',[50])]);assert.equal(two.filter(q=>q.got).length,1,'同時買同一張只有一個人拿到');
 v=await call('b');assert.equal(v.t[0],1);assert(!v.mine.some(m=>m.no===1),'看不到別人還沒撕的內容');
 await call('b',{op:'open',s:1,nos:[1]});assert.equal((await call('b')).t[0],1,'不能撕別人的');
 await call('a',{op:'open',s:1,nos:[1,'__proto__']});assert.equal((await call('b')).t[0],deck[0]);
 assert.equal((await buy('a',[10,11,12,13,14,15,16,17])).why,'max');
 assert.equal((await call('a',{op:'set',name:'x'})).ok,false);
 assert.equal((await call('a',{op:'new'},{key:KEY})).why,'left');assert.equal((await call('a',{op:'new',cnt:{A:3}},{key:KEY})).ok,false);
 v=await call('a',{op:'set',name:'中秋',px:{coin:9,pearl:0,max:0},pz:{A:['燈籠','帽子']}},{key:KEY});assert.equal(v.pz.A[1],'帽子');assert.equal((await buy('b',[60],{pay:'pearl',cost:0})).why,'price');
 for(let i=1;i<=100;i++)if(!(await call('e')).t[i-1])await buy('e',[i],{cost:9});
 v=await call('e');assert(Object.values(v.left).every(n=>n===0),'抽完每種賞都是 0');
 assert.equal((await call('a',{op:'log'},{key:KEY})).list.length,100);
 v=await call('a',{op:'new'},{key:KEY});assert.equal(v.s,2);assert(v.t.every(q=>q===0));assert.equal(v.mine.length,2,'換季後，沒撕的還能撕');
 v=await call('a',{op:'open',s:1,nos:[2,3]});assert.equal(v.mine.length,0);assert.equal((await buy('a',[1,2,3],{rid:r})).got.length,3,'換季後補問舊的一筆，不會扣錢又沒有籤');
 console.log('一番賞伺服器 OK')}
if(process.argv[2]==='check')check().catch(e=>{console.error(e);process.exit(1)});
else http.createServer(async(q,s)=>{const u=new URL(q.url,'http://localhost');let b='';for await(const c of q)b+=c;
 if(u.pathname==='/ichi'){const r=await worker.fetch(new Request(u,{method:q.method,headers:q.headers,body:q.method==='POST'?b:undefined}),env);s.writeHead(r.status,{'content-type':'application/json','set-cookie':r.headers.get('set-cookie')||''});return s.end(await r.text())}
 const f=u.pathname==='/'?__dirname+'/page.html':path.join(root,'public',path.normalize(u.pathname));fs.readFile(f,(e,d)=>{s.writeHead(e?404:200,{'content-type':({'.html':'text/html; charset=utf-8','.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream'});s.end(d)})}).listen(+process.argv[2]||8791,'127.0.0.1');
