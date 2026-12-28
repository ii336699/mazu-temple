// node tools/test/unit/sched-gift.test.cjs   定時贈送：時間到自動送、每人一次、沒人在線上也送、兩台設備不會互相蓋掉
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const flat=fs.readFileSync(path.join(__dirname,'../../../src/worker.js'),'utf8').replace(/^import .*;$/mg,'').replace('export default {','const worker={').replace(/export class/g,'class')
const {worker,Lobby}=new Function('DurableObject',flat+'\nreturn {worker,Lobby}')(class{constructor(c,e){this.ctx=c;this.env=e}})
const A='a'.repeat(32),B='b'.repeat(32),db=new Map([['I:aaaa1111',A],['P:'+A,{pid:'aaaa1111',code:'AAAAAAA',born:1,snap:'MZ-0123456789'}],['I:bbbb2222',B],['P:'+B,{pid:'bbbb2222',code:'BBBBBBB',born:1,snap:'MZ-0123456789'}]])
let alarm=0,hook=null;const pings=[],real=Date.now;let off=0;Date.now=()=>real()+off
const st={get:async k=>structuredClone(db.get(k)),put:async(k,v)=>{db.set(k,structuredClone(v))},delete:async k=>db.delete(k),list:async({prefix})=>new Map([...db].filter(([k])=>k.startsWith(prefix))),transaction:f=>f(st),setAlarm:async t=>{alarm=t},deleteAlarm:async()=>{alarm=0}}
const hall={fetch:async(u,o)=>{if(String(u).endsWith('/danids'))return new Response('["aaaa1111"]');if(String(u).endsWith('/giftping')){pings.push(JSON.parse(o.body));if(hook){const h=hook;hook=null;await h()}}return new Response('ok')}}
const env={ADMIN_KEY:{get:async()=>'k'},HALL:{idFromName:x=>x,get:()=>hall}},lobby=new Lobby({storage:st,getWebSockets:()=>[]},env);lobby.schedSeed=async()=>{}
env.LOBBY={idFromName:s=>s,get:()=>({fetch:(i,o)=>lobby.fetch(new Request(i,o))})}
let ip=0;const call=async(u,p,b,key)=>(await worker.fetch(new Request('https://t.invalid'+p,{method:b?'POST':'GET',headers:{cookie:'mzu='+u,'cf-connecting-ip':'10.0.0.'+ ++ip,...(key?{'x-key':key}:{})},body:b?JSON.stringify(b):undefined}),env)).json()
const add=(...L)=>call(A,'/schedule',{add:L,del:[]},'k'),H=36e5
;(async()=>{
 const at=Date.now()+H,g=(id,q,o)=>({id,at,k:'gift',g:q,...o})
 assert.equal((await call(A,'/schedule',{add:[g('x1',{kind:'coins',n:1})]})).ok,false) // 沒有密碼
 let r=await add(g('c1',{kind:'coins',n:500,from:'主委'},{txt:'新年快樂！',nm:'平安幣'}),g('p1',{kind:'pk',n:1,it:[['b','firefly',3]]}),g('o1',{kind:'item',k:'fu',n:2},{on:1}),g('d1',{kind:'dan',k:'d2',n:3}))
 assert.equal(r.ok,true);assert.equal(r.items.length,4);assert.equal(alarm,at)
 for(const bad of [{kind:'cat',t:1},{kind:'x',k:'silk1',n:1},{kind:'x',k:'cozya3',n:1},{kind:'x',k:'prismhat',n:1},{kind:'dan',k:'zz',n:1},{kind:'dan',k:'d2',n:99},{kind:'item',n:1}])assert.equal((await add(g('bad',bad))).bad,true,JSON.stringify(bad))
 // 另一台設備拿著舊清單：只加、只刪自己動的那一項
 r=await call(B,'/schedule',{items:[],add:[{id:'f1',at:at+H,k:'fw',sh:1}],del:['p1']},'k');assert.deepEqual(r.items.map(e=>e.id),['c1','o1','d1','f1'])
 r=await add(g('p1',{kind:'pk',n:1,it:[['b','firefly',3]]}));assert.equal(r.items.length,5)
 assert.deepEqual((await call(B,'/gifts')).gifts,[]) // 時間還沒到
 off=H+500;pings.length=0
 hook=async()=>{await call(B,'/schedule',{add:[{id:'late',at:at+2*H,k:'sl'}],del:[]},'k')} // 正在送的時候主委又加一項
 await lobby.alarm()
 r=await call(A,'/schedule',null,'k');assert.deepEqual(r.items.map(e=>e.id).sort(),['f1','late'])
 const now=pings.filter(p=>p.gift);assert(now.length>0);assert.equal(now[0].gift.k,'fu');assert.equal(new Set(now.map(p=>p.gift.g)).size,1)
 const b1=await call(B,'/gifts');assert.deepEqual(b1.gifts.map(q=>[q.kind,q.n,q.msg,q.all]),[['coins',500,'新年快樂！',1],['pk',1,undefined,1]]);assert.equal(b1.dan.n.d2,3)
 assert.equal((await call(A,'/gifts')).dan.n.d2,3);assert.equal((await call(B,'/gifts')).dan.n.d2,3) // 丹藥不會重複給
 // 同一項跑兩次（伺服器中途重開）也只有一份
 await st.put('sched',[{id:'c1',at,k:'gift',g:{kind:'coins',k:'',n:500,from:'主委'},on:0,txt:''},{id:'d1',at,k:'gift',g:{kind:'dan',k:'d2',n:3},on:0,txt:''}]);await lobby.alarm()
 const b2=await call(B,'/gifts');assert.equal(b2.gifts.filter(q=>q.kind==='coins').length,1);assert.equal(b2.dan.n.d2,3)
 // 每天
 await st.put('sched',[{id:'e1',at:Date.now(),k:'gift',daily:true,g:{kind:'coins',k:'',n:1,from:'主委'},on:0,txt:''}]);await lobby.alarm();off+=24*H;await lobby.alarm()
 assert.equal((await call(B,'/gifts')).gifts.filter(q=>q.n===1&&q.kind==='coins').length,2);assert.equal(db.get('sched').length,1)
 // 平常的「現在就送」不變
 assert.equal((await call(A,'/gift',{to:'all',kind:'coins',n:7,from:'主委'},'k')).ok,true);assert((await call(B,'/gifts')).gifts.some(q=>q.n===7&&q.all===1))
 const rid='r'.repeat(16);assert.equal((await call(A,'/dan',{op:'give',to:'all',k:'d1',n:1,rid},'k')).ok,true);assert.equal((await call(B,'/gifts')).dan.n.d1,1)
 assert.equal((await call(A,'/dan',{op:'give',to:'bbbb2222',k:'d1',n:2,rid:'q'.repeat(16)},'k')).sent,1);assert.equal((await call(B,'/gifts')).dan.n.d1,3)
 console.log('sched gift ok')
})().catch(e=>{console.error(e);process.exit(1)})
