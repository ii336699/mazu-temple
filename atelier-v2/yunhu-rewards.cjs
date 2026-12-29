'use strict';
// 雲湖測試站共用的房間擴充。僅在建置時套用，保留原本的家具編號和存檔。
const fs=require('node:fs');
const {furniture}=require('../public/three-maps/laketreasures.js');
const stamp='/* yunhu-room-v1 */';

// 內嵌在小鎮的測試站入口，不把房間管理介面暴露給地圖。
function receiveFurniture(room, life, persist) {
  const key='yunhu.story.v2';
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
  let timer;
  function receive(){
    clearTimeout(timer);
    if(document.hidden || window.MZ_NOBAGSAVE)return;
    if(!life.meAv() || life.busy() || room.visit){timer=setTimeout(receive,1200);return}
    const story=read(key);
    if(!Array.isArray(story?.got) || !story.got.length)return;
    const me=read('mz.id');
    if(!me){timer=setTimeout(receive,4000);return}
    const owners=[localStorage.getItem('mz.yunhu.furniture.who'),read('yunhu.wild.v1')?.who,localStorage.getItem('mz.flute.who')];
    if(owners.some(who=>who && who!==me))return;
    const bag=life.bag();
    if(!bag)return;
    const earned=new Set(story.got.map(g=>g?.name));
    const list=room.FURN.filter(f=>f.c==='yunhu' && earned.has(f.n) && !(bag.yunhuFurniture & (1<<f.k)));
    if(!list.length)return;
    localStorage.setItem('mz.yunhu.furniture.who',me);
    let count=0;
    for(const f of list){
      if(!room.ownId(f.id)){
        if(!room.giveF(room.FURN.indexOf(f),1))continue;
        count++;
      }
      bag.yunhuFurniture=(bag.yunhuFurniture|0)|(1<<f.k);
    }
    persist();life.profSave();
    if(count)life.toast('從雲湖帶回 '+count+' 件家具，在房間的「家具」選「雲湖」就能擺放。',4300);
  }
  function wake(){clearTimeout(timer);timer=setTimeout(receive,700)}
  window.addEventListener('storage',e=>{if(e.key===key||e.key==='mz.id')wake()});
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('pageshow',wake);
  wake();
}

function apply(html) {
  if(html.includes(stamp))return html;
  function sub(key,value) {
    const p=html.indexOf(key);
    if(p<0 || html.indexOf(key,p+1)!==-1)throw Error('雲湖家具找不到唯一的接點 '+key.slice(0,40));
    html=html.slice(0,p)+value+html.slice(p+key.length);
  }
  const base=['FD','T2FD'].reduce((n,s)=>n+html.match(new RegExp('const '+s+'="([^"]+)"'))[1].split(';').length,0);
  if(base!==338)throw Error('請先核對雲湖家具編號 338–344');
  sub('const FCAT=[["isl"',stamp+'\nFURN.push(...'+JSON.stringify(furniture)+');\nconst FCAT=[["yunhu","雲湖"],["isl"');
  sub('const SRCN={v:', 'const SRCN={y:"雲湖的任務",v:');
  sub('SRCS={c:"夾娃娃"','SRCS={y:"雲湖任務",c:"夾娃娃"');
  sub('const SCL=c=>c==="deco"', 'const SCL=c=>c==="yunhu"||c==="deco"');
  // 縮圖換了檔名，手機才不會拿到沒有茶譜的舊圖。
  sub(':f.c==="isl"?islThumb():',':f.c==="yunhu"?"room/f/thumb-yunhu2.webp":f.c==="isl"?islThumb():');
  const model='if(window.MZ_T2F&&MZ_T2F.has(F.c)){';
  sub(model,'if(F.c==="yunhu"){ gl.load("three-maps/models/treasures/"+F.file+".glb",done,undefined,fail);return; }\n '+model);
  const kit='"wild/flutekit.js","wild/flute.js"';
  sub(kit,'"wild/flutekit.js","three-maps/lakedizi.js","wild/flute.js"');
  sub('s.src=u+"?v=1229a"','s.src=u+(u==="wild/flute.js"?"?v=1228-yh1":"?v=1229a")');
  const launch='setTimeout(()=>{ window.BD_BASE="three-maps/";';
  sub(launch,'('+receiveFurniture.toString()+')(ROOMX,window.MZ_LIFEX,saveBag);\n  '+launch);

  // 274 以後舊欄位只有 5 bits 可寫件數。原本即有 64 種，put 會把 64 截到 31，
  // 但仍寫出 64 筆，後面的飾品與角色資料因而錯位。新碼保留前 30 筆，
  // 後 40 筆（304–343）按每件 2 bits 附在對齊後的尾端，結尾記號 YHF1。
  // 第 71 件起（344 雲霧茶譜）有拿到才改用多一個 byte 的 YHF2，可以記到 347；舊的取回碼照樣讀得到。
  //尾端不佔用頭型、髮色或服裝的欄位。
  sub('{ const xf=ROOMX&&ROOMX.packX?ROOMX.packX():[];',
      'const yhInventory=ROOMX&&ROOMX.packX?ROOMX.packX():[]; { const xf=yhInventory.slice(0,30);');
  const pad='while(bits.length%8) bits.push(0); const bytes=[];';
  sub(pad,`while(bits.length%8) bits.push(0);
  if(yhInventory.slice(30).some(Boolean)){
    const yhN=yhInventory.slice(70).some(Boolean)?74:70;
    put(0,8); for(let i=30;i<yhN;i++)put(yhInventory[i]||0,2);
    put(0x5948,16);put(yhN===74?0x4632:0x4631,16);
  }
  const bytes=[];`);
  const unpack='const bits=[]; bytes.forEach(b=>{ for(let i=7;i>=0;i--) bits.push((b>>i)&1); });';
  sub(unpack,`const yhEnd=bytes.slice(-4).join(), yhLen=yhEnd==="89,72,70,49"?15:yhEnd==="89,72,70,50"?16:0;
  const yhTail=yhLen && bytes.length>=yhLen && bytes[bytes.length-yhLen]===0 ? bytes.splice(-yhLen).slice(1,yhLen-4):null;
  `+unpack);
  // Older 338-piece preview clients clamped the 64-entry count to 31.
  sub('const n=get(5), xs=[]; for(let i=0;i<n;i++) xs.push(get(2));',
    'const n0=get(5), n=n0===31 && bits.length-p>=169 ? 64:n0, xs=[]; for(let i=0;i<n;i++) xs.push(get(2));');
  const ret='return {look,coins:coins+(shop&&shop.xc||0),items,red,poems,no,name,acc,gacha,cans,treat,cat,cats2,shop,daily,room,life,frz};';
  sub(ret,`if(yhTail&&room){for(let i=0;i<yhTail.length*4;i++){const v=(yhTail[i>>2]>>(6-(i%4)*2))&3;if(v)room.inv[304+i]=v;}}
  `+ret);
  return html;
}
module.exports={apply,receiveFurniture,build(){
  const b=process.env.CF_WORKERS_BRANCH;
  if(b && b!=='lake-next' && b!=='audio-fix')return;
  const file='public/index.html',src=fs.readFileSync(file,'utf8'),out=apply(src);
  if(src!==out)fs.writeFileSync(file,out);
}};
if(require.main===module)module.exports.build();
