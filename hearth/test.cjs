"use strict";
/* Offline. Evaluate only the actual assembled room and home layout modules.
   Every state mutation is confined to the disposable context below. */
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),assert=require("node:assert/strict");
const read=p=>fs.readFileSync(p,"utf8"), T=require(path.resolve("public/lib/three128a.js"));
const h=read("public/index.html"),main=h.slice(h.indexOf("ROOMX=(()=>{"),h.indexOf("/*ROOM>>*/"));
const env={IN_ARTIFACT:false,T,console,window:{},bag:{room:{v:2,it:[],inv:{}},coins:100000,lf:{frz:{lv:1,it:[["goldfish",7,0,0,0]]}}},HANDLERS:{},me:{sp:false},save(){},saveBag(){},markDirty(){},toast(){},openSheet(){}};
const {bag}=env,db=bag.room,stock=JSON.stringify(bag.lf.frz);
vm.createContext(env);
vm.runInContext(read("public/v35/town/homes.js"),env);
const homes=env.window.MZ_HM=env.window.MZ_HOMES(T,{gl1:false});
const hooks="hDefaults,hFree,hPrepare,hSwapAt,hArchive,hRecall,hRemember,hPaidCount,hSurface,hSinks,hFits,hAutoSpot,blocked,clash,restY,inBlk,hLoaded,hMoved,ST,tdir,usedN,invN,fidx,inLay,hTint,hFreeTint,hDye,hUndoList,hInvalid,hDress,hUndress,hSoak,standOK,walkPath,shuffleRoom";
vm.runInContext(main.replace("return RM; })();","Object.assign(RM,{"+hooks+"});return RM; })();"),env);
const r=env.ROOMX,ix=r.fidx,old=ix("appl12"),lamp=ix("lamp05"),sink=ix("sink1");
const ids=()=>Array.from(r.ST().it,t=>t[0]);
const at=i=>r.ST().it.findIndex(t=>t[0]===i);
const row=i=>r.ST().it[at(i)];
const tiers=[[],[503,504,505],[500,501,502,503,504,505]];
assert.equal(r.FURN.length,513); // 多的七件是雲湖任務的（跨年禮包組裝後排 507–513）
assert.equal(r.FURN[479].id,"lamp08");
assert(old>=0&&old<274);
assert.equal(r.FURN[old].p,6888);
assert.equal(r.FURN[old].hfile,"fridge0");
assert.equal(ix("fridge1"),480);assert.equal(sink,486);assert.equal(ix("stove0"),491);assert.equal(ix("tub"),499);
assert.equal(new Set(r.FURN.slice(480,506).map(f=>f.id)).size,26);
assert.equal(homes.hearthRows(0).length,0);
assert.equal(homes.hearthRows(1).length,3);
assert.equal(homes.hearthRows(2).length,5);

// Exercise the same catalog, discounted labels and transaction handlers as the live shop.
{
 const show=[];
 const priceTable=[
  [old,6888],[485,3800],[491,2800],[497,2400],[498,2800],[499,4800],
  [480,7888],[486,4800],[492,3800],[481,7888],[487,4800],[493,3800],
  [483,7888],[489,4800],[495,3800]
 ];
 const hidden=[482,484,488,490,494,496];
 env.openSheet=(kind,title,body)=>{assert.equal(kind,"lfFurn");show[0]=body};
 const shop=()=>{env.HANDLERS.fsCat("hearth");return show[0]};
 const buttons=s=>Array.from(s.matchAll(/data-act="fsBuy" data-v="(\d+)"/g),x=>+x[1]);
 assert.deepEqual(buttons(shop()),priceTable.map(x=>x[0]));
 assert.equal(r.FURN[old].n,"晨露雛菊冰箱");
 assert(show[0].includes("添購不會增加容量")&&show[0].includes("另購 0 件"));
 assert.equal(r.FURN.filter(x=>x.held).length,6);
 assert.equal(r.FURN.filter(x=>x.homeKit).length,6);
 for(const i of hidden){
   const f=r.FURN[i];
   assert(f.hide&&f.held&&f.src!=="b"&&f.p===0);
   assert(!show[0].includes(f.n));
 }
 for(const i of [...hidden,500,501,502,503,504,505]){
   const prev=JSON.stringify(bag);env.HANDLERS.fsBuy(String(i));assert.equal(JSON.stringify(bag),prev);
 }
 const raw=main.slice(main.indexOf("function hOptions("),main.indexOf("function hChoose("));
 env.catalog=r.FURN;env.testInv=r.invN;env.testOut=r.usedN;env.testFree=r.hFree;
 const options=vm.runInContext("((FURN,invN,usedN,hFree,RM)=>{"+raw+";return hOptions;})(catalog,testInv,testOut,testFree,ROOMX)",env);
 for(const i of [old,485,491])assert(!/星夜鎏金|珍珠潮汐/.test(options([i])));
 for(const i of hidden){
    assert(r.giveF(i,1));assert(options([r.FURN[i].hk==="sink"?485:r.FURN[i].hk==="stove"?491:old]).includes(r.FURN[i].n));
    delete db.inv[i];
 }
 const chairGifts=h.slice(h.indexOf("function giftXCats()"),h.indexOf("function giftXName("));
 env.GIFT_TO=null;env.me.sp=true;
 const giftIds=vm.runInContext(chairGifts+';giftXCats().filter(c=>c[0]==="furn").flatMap(c=>c[2]().map(x=>x[0]))',env);
 for(const i of [...hidden,...priceTable.map(x=>x[0])])assert.equal(giftIds.filter(v=>v==="furn"+i).length,1);
 for(const i of [500,501,502,503,504,505])assert(!giftIds.includes("furn"+i));
 env.me.sp=false;
 const saleSrc=h.slice(h.indexOf("function shopDisc(k)"),h.indexOf("L.shopDisc=shopDisc;"));
 env.affection=0;
 env.LIFE=vm.runInContext('(()=>{const KEEP={"tw:furn":{ppl:[{}]}},NR=()=>({a:affection});'+saleSrc+';return {dPrice};})()',env);
 const balance=bag.coins;
 for(const [points,rate] of [[0,1],[10,.95],[30,.9],[60,.85],[100,.8]]){
   env.affection=points;
   const body=shop();
   for(const [i,p] of priceTable){
     const f=r.FURN[i],amt=Math.round(p*rate);
     assert(f.src==="b"&&!f.hide&&f.p===p);
     assert(body.includes("<b>"+f.n+"</b>　"+amt+" 幣"));
     assert(body.includes("url(room/hearth/"+(f.hfile||f.id)+".webp)"));
     bag.coins=amt-1;env.HANDLERS.fsBuy(String(i));assert.equal(bag.coins,amt-1);assert(!r.invN(i));
     bag.coins=amt*4;for(let j=0;j<4;j++)env.HANDLERS.fsBuy(String(i));
     assert.equal(bag.coins,amt);assert.equal(r.invN(i),3);assert(!buttons(show[0]).includes(i));
     delete db.inv[i];
   }
 }
 bag.coins=balance;delete env.LIFE;
 assert.equal(JSON.stringify(bag.lf.frz),stock);
 console.log("OK · 15 live SKUs × 5 price tiers, 6 reserved, 6 free aliases, insufficient funds, purchase cap, swap menu, gifts and shared storage");
}

const plan=k=>{r.plan(k);r.inLay(r.ST().pl);r.hPrepare()};
for(let k=0;k<=2;k++){
 const layouts=[null,...[1,2].map(j=>homes.LAYR[k].map(q=>q[j]))];
 for(const layout of layouts){
   delete db.kit;db.it=[];db.pl=layout;plan(k);
   assert.deepEqual(ids(),tiers[k]);
   const before=JSON.stringify(db);
   r.hPrepare();assert.equal(JSON.stringify(db),before);
   for(const t of db.it){assert(!r.inBlk(t));assert(!r.blocked(t));assert.equal(r.invN(t[0]),1);assert.equal(r.usedN(t[0]),1);}
   assert.equal(r.hPaidCount(db),0);
   for(const t of db.it.slice()){
     const i=t[0],F=r.FURN[i],idx=at(i);
     assert(F.hide);assert.equal(r.giveF(i,1),false);assert.equal(r.grantId(F.id),"");
     assert.equal(r.freeN(F.id),0);assert(!r.ownList().some(x=>x.i===i));
     db.it.splice(idx,1);assert(!r.takeId(F.id));assert.equal(r.invN(i),1);
     assert(!r.blocked(t));assert.equal(r.standOK(t[1],t[2]),true);
     r.hPrepare();assert.equal(at(i),-1);
     db.it.splice(idx,0,t);
     assert.equal(r.standOK(t[1],t[2]),false);
   }
   assert.deepEqual(db.inv,{});
 }
}
console.log("OK · six individually removable pieces, all tiers and partition extremes, no ghost colliders, no resale or transfers");
delete db.kit;delete db.pl;db.inv[old]=2;db.inv[lamp]=1;db.it=[[old,0,0,0]];plan(2);
assert.equal(r.invN(old),2);assert.equal(r.usedN(old),1);
assert.equal(r.hDye('"><iframe>'),"");assert.equal(r.hDye('#0A92e0'),'#0A92e0');
assert.equal(r.hUndoList([[501,1,2,0],[501,1,1,0],[480,1,1,0]]).length,1);
env.HANDLERS.fsCat("hearth");
for(const i of [480,480,486,492,501])env.HANDLERS.fsBuy(String(i));
assert.equal(bag.coins,100000-7888*2-4800-3800);assert.equal(db.inv[480],2);assert.equal(db.inv[sink],1);assert.equal(db.inv[501],undefined);
assert(r.ownList().some(x=>x.i===492));assert.equal(r.hSwapAt(at(501),492),false);
assert.equal(r.hSwapAt(at(501),487),false);
const k0=at(501), s0=at(500), f0=at(502),loc=JSON.stringify(row(501).slice(1,4));
assert(r.hSwapAt(k0,486));assert.equal(r.usedN(486),1);assert.equal(r.freeN("sink1"),0);
assert.equal(r.usedN(501),0);assert.equal(r.invN(501),1);
assert.equal(r.usedN(500),1);assert.equal(r.usedN(492),0);
assert(r.hSwapAt(s0,492));assert.equal(r.usedN(492),1);assert.equal(r.usedN(500),0);
assert.equal(JSON.stringify(row(486).slice(1,4)),loc);
row(486)[7]="#eab0c1";r.hRemember(row(486));row(492)[7]="#abebcd";r.hRemember(row(492));
assert.equal(r.hRecall([486,1,1,0])[7],"#eab0c1");
assert.equal(row(492)[7],"#abebcd");
assert(!r.takeId("sink1"));assert(!r.takeId("kit_sink0"));
assert(r.hSwapAt(f0,480));assert.equal(r.freeN("fridge1"),1);
assert.equal(JSON.stringify(bag.lf.frz),stock);
const snapshot=JSON.parse(r.snap());assert(!("inv" in snapshot));assert(!("plans" in snapshot.kit));assert(!("paint" in snapshot.kit));
assert.equal(snapshot.it[k0][7],"#eab0c1");assert.equal(snapshot.it[s0][7],"#abebcd");
const local=JSON.stringify(bag);
r.visit={room:{...snapshot,inv:{}}};plan(2);
assert.equal(at(501),-1);assert(!r.hSwapAt(k0,501));r.restore({inv:{480:5},it:[]});assert.equal(JSON.stringify(bag),local);
r.visit={room:{v:2,it:[],inv:{}}};plan(1);assert.deepEqual(ids(),tiers[1]);assert.equal(JSON.stringify(bag),local);
r.visit=null;plan(2);
console.log("OK · shop, independent swaps, original paid inventory, stored dye, shared room snapshots and visitor isolation");
const t=[lamp,0,2,0];db.it.push(t);assert(r.hAutoSpot(t));assert(!r.blocked(t));assert.equal(r.restY(t),.9);
assert(r.hSwapAt(k0,501));assert.equal(r.restY(t),.9);assert.equal(row(501)[7],"");
assert(r.hSwapAt(k0,486));assert.equal(r.restY(t),.9);assert.equal(row(486)[7],"#eab0c1");
const [cx,cz]=r.hSinks()[0];assert(r.blocked([lamp,cx,cz+.45,0]));assert.equal(r.restY([lamp,cx,cz+.45,0]),0);
const current=db.it;r.shuffleRoom();
assert.equal(r.usedN(lamp),1);assert.equal(r.restY(row(lamp)),.9);assert.equal(r.usedN(486),1);
db.it=current;delete db.prev;
const t2=t.slice();assert(r.blocked(t2));
const sCopy=[sink,-1.6,3.2,0,1,0,0,"#b17f8d"];
db.inv[sink]++;db.it.push(sCopy);
const little=[lamp,-1.05,3.2,0];db.it.push(little);
assert(r.hLoaded(sCopy));assert(!r.blocked(little));assert.equal(r.restY(little),.9);
const bad=[lamp,-2.15,3.2,0];assert(r.blocked(bad));assert(r.hInvalid(bad,[lamp,0,2,0]));
db.it.pop();assert(!r.hLoaded(sCopy));
for(let a=0;a<360;a+=15){
  const q=Math.round(a/90);sCopy[3]=q%4;sCopy[5]=q*90-a;
  const rad=a*Math.PI/180,x=sCopy[1]+.55*Math.cos(rad),z=sCopy[2]+.55*Math.sin(rad);
  const v=[lamp,x,z,0];assert.equal(r.restY(v),.9);
  assert(r.hMoved(v,{x,z})); assert(!r.clash(v,sCopy)); assert.equal(r.restY(v),.9);
}
sCopy[3]=sCopy[5]=0;
const mat=new T.MeshStandardMaterial({color:0xeeeeee});mat.name="Tint_test";
const block=new T.Mesh(new T.BoxGeometry(1,1,1),mat),other=block.clone();
r.hTint(block,"#2244ff"); assert.notEqual(block.material,other.material);assert.equal(other.material.color.getHex(),0xeeeeee);
r.hTint(block,"");assert.equal(block.material.color.getHex(),0xeeeeee); r.hFreeTint(block);
console.log("OK · movable surface, bowl, edge constraint, loaded counter, 24 angles, isolated material colors");
const fx=new T.Group(), limbs=new T.MeshStandardMaterial({color:0xf0af96});
env.G={hand:new T.SphereGeometry(.055),arm:new T.CylinderGeometry(.05,.056,.26),leg:new T.CylinderGeometry(.068,.062,.28)};
const av={parts:fx,hips:new T.Group(),torso:new T.Group(),head:new T.Group(),hands:[new T.Mesh(env.G.hand,limbs)]};
fx.add(av.hips);av.hips.add(av.torso);av.torso.add(av.head);
const coat=new T.Group(),hat=new T.Group();hat.name="hat-mock";hat.visible=false;
av.head.add(hat);av.torso.add(coat);av.hips.position.y=.31;av.torso.rotation.x=.012;av.head.rotation.x=-.018;
for(let i=0;i<3;i++){
 r.hDress(av,new T.Group());r.hSoak(av,1,1.35);
 assert(!coat.visible&&!hat.visible);assert(av._hSuit);assert.equal(av._hSuit.arms[0].children.length,3);
 r.hUndress(av);assert(coat.visible&&!hat.visible);assert(!av._hSuit);assert.equal(av.torso.children.length,2);
 assert.equal(av.hips.position.y,.31);assert.equal(av.torso.rotation.x,.012);assert.equal(av.head.rotation.x,-.018);
}
console.log("OK · three towel changes, original visibility and pose restored");
const openStart=main.indexOf("function hOpen("),openEnd=main.indexOf("function hCounterPoint(",openStart);
const fz=h.slice(h.indexOf("const FZ_ADD=["),h.indexOf("L.frzPack=()=>"));
env.RM=r;env.LF=()=>bag.lf;env.document={body:{classList:{add(){},remove(){}}}};
vm.runInContext(main.slice(openStart,openEnd)+fz+";window.MZ_FRIDGE=()=>{opened.push([FZ(),fzRows()*FZ_W]);};",env);
env.opened=[];
for(const id of ["appl12","old04","kit_fridge0","fridge1","fridge2","fridge3","fridge4","fridge5"]){
 assert(env.hOpen(r.FURN[ix(id)],0));
 const newest=env.opened.at(-1);
 assert.equal(newest[0],bag.lf.frz);assert.equal(newest[1],420);
}
assert.equal(env.opened.length,8);
r.visit={room:{}};assert(env.hOpen(r.FURN[ix("fridge1")],0));assert(env.hOpen(r.FURN[ix("sink1")],0));
assert.equal(env.opened.length,8);r.visit=null;
let cooked=0;r.cookBtn=()=>cooked++;
for(const f of r.FURN.filter(f=>f.hk==="stove"))assert(env.hOpen(f,0));
assert.equal(cooked,7);
r.visit={room:{}};assert(env.hOpen(r.FURN[500],0));assert.equal(cooked,7);r.visit=null;
console.log("OK · both legacy fridge IDs and five new models open the same storage, visitors blocked");
for(const [i,f] of [r.FURN[old],...r.FURN.slice(480,500),{id:"towel"}].entries()){
 const root=path.join("public/room/hearth",f.hfile||f.id);
 const file=fs.readFileSync(root+".glb");
 assert.equal(file.toString("utf8",0,4),"glTF");assert.equal(file.readUInt32LE(4),2);assert.equal(file.readUInt32LE(8),file.length);
 const doc=JSON.parse(file.toString("utf8",20,20+file.readUInt32LE(12)));
 assert(!doc.buffers.some(b=>b.uri));assert(!(doc.images||[]).some(m=>m.uri));
 if(f.hk==="sink"||f.hk==="stove")assert(doc.materials.some(m=>m.name?.startsWith("Tint")),root+" needs a tintable cabinet");
 if(f.id!=="towel")assert.equal(fs.readFileSync(root+".webp").toString("ascii",8,12),"WEBP");
}
console.log("OK · 22 self-contained GLBs, catalog thumbnails and recolorable surfaces");
async function saveChecks(){
 const full=JSON.parse(JSON.stringify({bag})), copy=JSON.stringify(full);
 const save=read("cozy/save.js");
 const worker=read("src/worker.js");
 assert(worker.includes(save.trim()),"Run upstream cozy/build.cjs first.");
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 await new AsyncFunction("uid","full",save).call({ctx:{storage:{get:async()=>({})}}},"test",full);
 assert.equal(JSON.stringify(full),copy);
 const before=JSON.stringify(db.inv);
 const keep=db.it.find(t=>t[0]===505).slice(1,4);db.it.splice(at(503),1);
 assert(r.shrinkTo(1)>0);plan(1);
 assert.equal(at(503),-1);assert.equal(r.invN(503),1);assert.equal(r.invN(501),0);
 assert.equal(JSON.stringify(db.inv),before);
 assert(r.shrinkTo(0)>0);plan(0);assert.equal(r.invN(503),0);
 assert.equal(JSON.stringify(db.inv),before);assert.equal(r.freeN("sink1"),2);
 plan(2);assert.equal(r.invN(501),1);assert.equal(r.invN(lamp),1);assert.equal(r.invN(old),2);
 assert.equal(at(501),-1);assert.equal(at(500),-1);assert.equal(at(502),-1);assert.equal(at(503),-1);
 assert.equal(r.usedN(504),1);assert.equal(r.usedN(505),1);
 assert.equal(JSON.stringify(row(505).slice(1,4)),JSON.stringify(keep));
 const fake={...JSON.parse(r.snap()),inv:{480:99,490:99,502:99},it:[[490,2,2,0],[480,0,0,0],[502,2,2,0]]};
 r.restore(fake);assert.equal(r.invN(490),0);assert.equal(r.invN(480),2);assert.equal(r.usedN(480),0);assert.equal(r.usedN(490),0);
 assert.equal(r.invN(502),1);assert.equal(r.usedN(502),0);
 assert(r.takeId("stove1"));assert.equal(r.invN(492),0);assert(!r.takeId("kit_stove0"));
 assert(!Object.keys(db.inv).some(n=>+n>=500));assert.equal(JSON.stringify(bag.lf.frz),stock);
 console.log("OK · server room receipt filter (offline), downgrade, re-upgrade, stored items, legacy import and paid stock");
}
saveChecks().catch(e=>{console.error(e);process.exitCode=1;});
