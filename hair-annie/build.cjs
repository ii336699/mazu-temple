'use strict'
// Annie 的剪髮店，最後一個組裝步驟（接在 hair-extra 後面）。
// 髮型只有一套編號（hair-extra/names.json）。主委送的記在伺服器帳本，
// 跟 Annie 買的或任務拿到的記在存檔 bag.lf.own.an，兩邊不會互相蓋掉。
// 第 0–21 位 = 64–85 號；第 24、25 位 = 112、113 號（山茶雙髻、晴子的小髮捲）。
// 88–99 號是主委送的，Annie 沒有賣，也不在這個欄位裡。
const fs=require('node:fs'), vm=require('node:vm')
if(process.env.CF_WORKERS_BRANCH && process.env.CF_WORKERS_BRANCH!=='main') process.exit(0)
const names=require('../hair-extra/names.json'), ids=names.map((n,i)=>n&&(i<22||i>=48)?i+64:0).filter(Boolean)
// 前 22 款的模型共用藍色底漆；這是 Annie 剪完的自然髮色
const natural=['#3c2820','#311f1b','#7d5238','#353d56','#985b3b','#382a37','#212129','#402c25','#767483','#24262f','#914c2c','#9d3628',
  '#482630','#754363','#241a26','#483252','#8b5941','#34536c','#955977','#533334','#a2744e','#492925']
const MARK='/* hair-annie:client-1 */', WMARK='/* hair-annie:server-1 */'
function client(h){
  if(h.includes(MARK))return h
  function sub(a,b){
    if(h.split(a).length!==2)throw Error('Annie hair client anchor: '+a.slice(0,85))
    h=h.replace(a,()=>b)
  }
  if(!h.includes('/* hair-extra:client-1 */'))throw Error('Build after hair-extra')
  if(natural.length!==22)throw Error('Annie colours')
  // 這幾個名字在遊戲裡不能有第二個（12/31 的剪髮動作也叫 annieCut，撞名會變成扣了錢卻沒換髮型）
  for(const n of ['hairAnnieOk','hairAnnieBit','hairAnnieTone','HAIR_ANNIE_TONE'])if(h.includes(n))throw Error('Name already used: '+n)
  sub('if(v>=64)return hairGrantSet.has(v);','if(v>=64)return AnnieHair.owned(v);')
  sub('function canWearHairC(v){',MARK+String.raw`
const HAIR_ANNIE_TONE=${JSON.stringify(natural)};
const hairAnnieOk=id=>${JSON.stringify(ids)}.includes(id), hairAnnieBit=id=>1<<(id<86?id-64:id-88);
/* The dye sliders' own numbers for a natural colour, so everyone else sees it too. */
function hairAnnieTone(id){
  const c=new T.Color(HAIR_ANNIE_TONE[id-64]),q={h:0,s:0,l:0};
  for(const k of ["r","g","b"])c[k]=Math.pow(c[k],1/DYE_G);
  c.getHSL(q);
  return [1+Math.round(q.h*72)%72,Math.round(q.s*20),Math.round(q.l*40)];
}
const AnnieHair=Object.freeze({
  ids:Object.freeze(${JSON.stringify(ids)}),
  owned:id=>validHair(id)&&id>=64&&(hairGrantSet.has(id)||hairAnnieOk(id)&&!!((bag.lf?.own?.an|0)&hairAnnieBit(id))),
  grant(id){
    if(!hairAnnieOk(id)||AnnieHair.owned(id))return false;
    const lf=bag.lf||(bag.lf={}), o=lf.own||(lf.own={});
    o.an=(o.an|0)|hairAnnieBit(id);
    return true;
  },
  /* A player who has not dyed their hair gets the natural colour. Their own dye always stays. */
  dress(look,id){
    const l=look.slice(), auto=String(bag.lf?.anDye||"");
    if(l[15]>0&&auto===[l[15],l[16],l[17]].join())l[15]=l[16]=l[17]=0;
    l[1]=id;
    if(!(l[15]>0)&&HAIR_ANNIE_TONE[id-64])[l[15],l[16],l[17]]=hairAnnieTone(id);
    return l;
  },
  wear(id){
    if(!hairAnnieOk(id)||!canWearHairC(id))return false;
    LIFE.annieWear(id);
    return me.look[1]===id;
  }
});
function canWearHairC(v){`)
  sub('A、B、C、M、F 系列是主委送的）。','A、B、C、M、F 系列是主委送的）。找 Annie 剪過的髮型也可以在這裡換。')
  sub('function wearNow(i,n){ if(i===1&&!canWearHairC(n))return; const l=me.look.slice(); l[i]=n;',String.raw`L.annieWear=id=>{
  if(!hairAnnieOk(id)||!canWearHairC(id))return;
  const l=AnnieHair.dress(me.look,id), own=me.look[15]>0&&String(bag.lf?.anDye||"")!==me.look.slice(15,18).join();
  if(!own)LF().anDye=l[15]>0?l.slice(15,18).join():"";
  me.look[15]=l[15];me.look[16]=l[16];me.look[17]=l[17];
  wearNow(1,id);
};
function wearNow(i,n){ if(i===1&&!canWearHairC(n))return; const l=me.look.slice(); if(i===1&&n!==l[1]&&!HAIR_ANNIE_TONE[n-64]&&l[15]>0&&String(bag.lf?.anDye||"")===l.slice(15,18).join())l[15]=l[16]=l[17]=0; l[i]=n;`)
  return h
}
function worker(w){
  if(w.includes(WMARK))return w
  function sub(a,b){
    if(w.split(a).length!==2)throw Error('Annie hair server anchor: '+a.slice(0,85))
    w=w.replace(a,()=>b)
  }
  sub('function hairSave(full,owned){',WMARK+`
const annieHas=(full,id)=>${JSON.stringify(ids)}.includes(id)&&!!((full?.bag?.lf?.own?.an|0)&(1<<(id<86?id-64:id-88)));
const annieKeys=full=>hairKeys.filter(k=>k&&annieHas(full,25+Number(k.slice(3))));
function hairSave(full,owned){`)
  sub('!owned.includes(hairKeys[l[1]-64])','!owned.includes(hairKeys[l[1]-64])&&!annieHas(full,l[1])')
  // 讓同一區的其他玩家也看得到跟 Annie 買的髮型
  sub(`return json({couture:/^[a-f0-9]{24,40}$/.test(uid||"")?await coutureList(this.ctx.storage,uid):[]});`,
    `if(!/^[a-f0-9]{24,40}$/.test(uid||""))return json({couture:[]});
      const list=await coutureList(this.ctx.storage,uid), F=await this.ctx.storage.get("F:"+uid);
      return json({couture:[...new Set([...list,...annieKeys(F?.full)])]});`)
  return w
}
module.exports={client,worker,ids,natural}
if(require.main===module){
  const page='public/index.html',server='src/worker.js'
  const h=client(fs.readFileSync(page,'utf8')),w=worker(fs.readFileSync(server,'utf8'))
  for(const [,s] of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(s)
  new vm.Script(w.replace(/^import .*$/gm,'').replace('export default {','const __builtWorker={').replaceAll('export class ','class '))
  fs.writeFileSync(page,h);fs.writeFileSync(server,w)
  console.log('Annie · '+ids.length+' cuts, own ledger beside chair gifts')
}
