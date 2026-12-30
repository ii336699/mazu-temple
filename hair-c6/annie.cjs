'use strict'
// Same permanent IDs and 8-bit extension as the town's Hair84 client.
// A4, B5 and two retired slots (86/87) stay empty. Never renumber a save.
const styles=[
  ['M01 圓弧鍋蓋','#3c2820'],['M02 逆風少年','#311f1b'],['M03 八字外翻','#7d5238'],
  ['M04 星芒碎髮','#353d56'],['M05 雲朵短捲','#985b3b'],['M06 不對稱斜瀏海','#382a37'],
  ['M07 浪人髮髻','#212129'],['M08 復古油頭','#402c25'],['M09 羽翹狼尾','#767483'],
  ['M10 刺蝟平頭','#24262f'],['M11 粗繩扭辮','#914c2c'],['M12 烈焰莫霍克','#9d3628'],
  ['F01 內彎短鮑伯','#482630'],['F02 波浪雙馬尾','#754363'],['F03 齊瀏海公主切','#241a26'],
  ['F04 捲鬚雙丸子','#483252'],['F05 側編麻花辮','#8b5941'],['F06 人魚長波浪','#34536c'],
  ['F07 花瓣精靈短髮','#955977'],['F08 噴泉高馬尾','#533334'],['F09 螺旋公主捲','#a2744e'],
  ['F10 校園雙辮','#492925'],null,null,['山茶雙髻','#3a1521'],['晴子的小髮捲','#463021']
]
function client(h){
  if(h.includes('/* annie-hair:client-1 */'))return h
  function sub(a,b,count=1){
    if(h.split(a).length!==count+1)throw Error('Annie hair client anchor: '+a.slice(0,85))
    h=h.split(a).join(b)
  }
  const names=h.match(/const HAIRS=(\[.*?\]);/)[1]
  const old=JSON.parse(names), colors=h.match(/const HAIR3_AVG=(\[.*?\]), HAIR8_AVG/)[1]
  if(old.length!==64||!old[63].startsWith('C6 ')||JSON.parse(colors).length!==18||!h.includes('["h",33]'))throw Error('Expected slots through C6')
  if(!old[49].endsWith(' A4')||!old[56].endsWith(' B5'))throw Error('Unexpected A/B order')
  old[49]=old[56]=null
  sub('const HAIRS='+names+';', 'const HAIRS='+JSON.stringify(old.concat(styles.map(s=>s&&s[0])))+';')
  sub('const HAIR3_AVG='+colors+',','const HAIR3_AVG='+JSON.stringify(JSON.parse(colors).concat(styles.map(s=>s&&s[1])))+',')
  const a=h.indexOf('const isHairC='), b=h.indexOf('function localHairC(',a)
  if(a<0||b<a)throw Error('Missing C permissions')
  sub(h.slice(a,b),String.raw`/* annie-hair:client-1 */
const validHair=v=>Number.isInteger(v)&&v>=0&&v<HAIRS.length&&HAIRS[v]!=null;
const isHairC=v=>v>=58&&validHair(v);
const isHairCGift=k=>/^hst/.test(k)&&(!/^hst(?:0|[1-9]\d*)$/.test(k)||!validHair(25+Number(k.slice(3)))||Number(k.slice(3))>=33);
const annieHairId=id=>validHair(id)&&id>=64;
const annieHairKey=id=>"h"+Math.floor((id-25)/30), annieHairBit=id=>1<<((id-25)%30);
const annieHairOwned=id=>annieHairId(id)&&!!((bag.lf?.own?.[annieHairKey(id)]|0)&annieHairBit(id));
const AnnieHair=Object.freeze({
  ids:Object.freeze(HAIRS.map((_,i)=>i).filter(annieHairId)),
  owned:annieHairOwned,
  grant(id){
    if(!annieHairId(id)||annieHairOwned(id))return false;
    const lf=bag.lf||(bag.lf={}), o=lf.own||(lf.own={}), k=annieHairKey(id);
    o[k]=(o[k]|0)|annieHairBit(id);
    return true;
  },
  wear(id){
    if(!annieHairId(id)||!canWearHairC(id))return false;
    LIFE.annieWear(id);
    return me.look[1]===id;
  }
});
function canWearHairC(v){
  if(!validHair(v))return false;
  if(v<58||me.sp)return true;
  if(v>=64)return annieHairOwned(v);
  return !!((bag.lf?.own?.h1|0)&(1<<(v-55)));
}
function hairWire(l){
  if(validHair(l[1])&&l[1]<64)return l;
  const out=l.slice(0,19);out[1]=1;
  if(validHair(l[1]))out[19]=l[1];
  return out;
}
function hairRead(l){
  if(!Array.isArray(l)||l[1]==null)return 0;
  if(l[1]===1&&l.length===20&&annieHairId(l[19]))return l[19];
  return validHair(l[1])?l[1]:1;
}
`)
  // The original 22 meshes share a blue vertex paint. Preserve strand shading
  // by applying the chosen salon colour (or the wearer's custom dye) as gain.
  sub('function dyeGain(l){ if(!(l[15]>0)',`function dyeGain(l){ if(l[1]>=64&&l[1]<=85){const c=l[15]>0?dyePaint(l[15]-1,l[16],l[17]):new T.Color(hairOwn(l)),a=new T.Color("#1c37b2");for(const k of ["r","g","b"])c[k]=Math.min(12,c[k]/Math.max(.02,a[k]));return c;} if(!(l[15]>0)`)
  sub('if(SilkV2.shopStyle(out[3])','out[1]=hairRead(l); if(SilkV2.shopStyle(out[3])')
  sub('function premOwned(i,n){ if(me.sp)', 'function premOwned(i,n){ if(i===1&&!validHair(n))return false; if(me.sp)')
  sub('i<HAIRS.length;i++) FIT2["hr"+i]={};','i<HAIRS.length;i++) if(validHair(i))FIT2["hr"+i]={};')
  sub('Array.from({length:HAIRS.length-25},(_,i)=>25+i)', 'Array.from({length:HAIRS.length-25},(_,i)=>25+i).filter(validHair)')
  sub("hat=0,gain=null){const g=new T.Group();g.name='hair-'+v;", "hat=0,gain=null){if(!validHair(v))v=1;const g=new T.Group();g.name='hair-'+v;")
  // The twenty-four cuts are available through Annie alone. The original
  // salon, chair gifts, raffles and transferable LIFE code keep their ranges.
  sub('for(let v=25;v<HAIRS.length;v++) o.push([v-25,','for(let v=25;v<64;v++) if(validHair(v))o.push([v-25,')
  sub('put(hasBit(o[ownKey(k,q)],q%30)?1:0,1);', 'put((k!=="h"||validHair(q+25))&&hasBit(o[ownKey(k,q)],q%30)?1:0,1);')
  sub('if(get(1)){ const kk=ownKey(k,q);','if(get(1)&&(k!=="h"||validHair(q+25))){ const kk=ownKey(k,q);')
  sub('if((i===1&&isHairC(n))||j<0','if((i===1&&(!validHair(n)||n>=46))||j<0')
  sub('if(i<0||25+i>=HAIRS.length)','if(!Number.isInteger(i)||i<0||i>=39||!validHair(25+i))')
  sub('const gxOf=k=>{ const m=',String.raw`const gxOf=k=>{ if(/^hst/.test(k)&&!/^hst(?:0|[1-9]\d*)$/.test(k))return null; const m=`)
  sub('A、B、C 系列是主委送的）。','A、B、C 系列是主委送的）。找 Annie 做過的髮型也可以在這裡換。')
  sub('function wearNow(i,n){','L.annieWear=id=>{ if(annieHairId(id)&&canWearHairC(id))wearNow(1,id); };\nfunction wearNow(i,n){')
  sub('put(1,4); for(let i=0;i<13;i++) put((me.look[i]||0)&31,5);',
    'const baseHair=hairWire(me.look)[1]; put(1,4); for(let i=0;i<13;i++) put((i===1?baseHair:me.look[i]||0)&31,5);')
  sub('put(((me.look[1]|0)>>5)&1,1);','put((baseHair>>5)&1,1);')
  // Keep the 48-bit Hair84 extension after dye, extra eyes and head flags.
  sub('if(!Dye55.custom(me.look[14])&&Math.ceil(bits.length/8)*8-at55>=25)',`{
    const id=me.look[1];
    if(annieHairId(id)){
      if(!(me.look[18]>0)){
        const o=bag.lf?.own||{};
        if(!(((o.e1>>>28)&3)||(o.e2&32767))){ if(!(me.look[15]>0))put(0,1); put(0,1); }
        put(0,1);
      }
      put(0x485201,24); put(id,8); put(255-id,8); put(0xa5,8);
    }
  }
  if(!Dye55.custom(me.look[14])&&Math.ceil(bits.length/8)*8-at55>=25)`)
  sub('  return {look,coins:',`  if(bits.length-p>7){
    if(bits.length-p<48||bits.length-p>55||get(24)!==0x485201)return null;
    const id=get(8);
    if(look[1]!==1||id<64||id>=HAIRS.length||get(8)!==255-id||get(8)!==0xa5||bits.slice(p).some(Boolean))return null;
    look[1]=validHair(id)?id:1;
  }
  if(!validHair(look[1]))look[1]=1;
  return {look,coins:`)
  const wire=h.match(/,l:(\(CoutureGift\.fixed\(me\.look\[3\]\).*?:me\.look),x:\+PG/)[1]
  sub(',l:'+wire+',x:+PG',',l:hairWire('+wire+'),x:+PG')
  sub('l:me.look,eq:myEq()', 'l:hairWire(me.look),eq:myEq()',5)
  sub('cl:me.look,ce:myEq()', 'cl:hairWire(me.look),ce:myEq()',2)
  sub('RPA.set(id,a); }','RPA.set(id,a); } else { const next=sanitizeLook(pr.l,pr.q===1); if(String(next)!==String(a.look))a.setLook(next); }')
  sub('"/save?s=1"','"/save?s=1&hair=256"')
  sub('full:{bag,me}', 'hair256:1,full:{bag,me}',3)
  return h
}
module.exports={client,styles}

// The one-save server uses the same ownership fields as the town salon.
// Return legacy hair 1 to older browsers and retain modern bits when they save.
function worker(w){
  if(w.includes('/* annie-hair:server-1 */'))return w
  function sub(a,b){
    if(w.split(a).length!==2)throw Error('Annie hair server anchor: '+a.slice(0,85))
    w=w.replace(a,()=>b)
  }
  sub('const coutureKey=uid=>',`/* annie-hair:server-1 */
const annieCuts=new Set(${JSON.stringify(styles.map((s,i)=>s&&i+64).filter(Boolean))});
const oldCut=id=>Number.isInteger(id)&&id>=0&&id<64&&id!==49&&id!==56;
function annieSave(full,prev,legacy=false){
  if(!full?.me||!full?.bag)return;
  const l=full.me.look, b=full.bag, before=prev?.bag;
  if(legacy&&before){
    const previous=prev.me?.look?.[1];
    if(l?.[1]===1&&annieCuts.has(previous))l[1]=previous;
    for(const id of annieCuts){
      const key="h"+Math.floor((id-25)/30), bit=1<<((id-25)%30);
      if((before.lf?.own?.[key]|0)&bit){
        if(!b.lf||typeof b.lf!=="object")b.lf={};
        if(!b.lf.own||typeof b.lf.own!=="object")b.lf.own={};
        b.lf.own[key]=(b.lf.own[key]|0)|bit;
      }
      if(before.pfit?.r?.[id]){
        if(!b.pfit||typeof b.pfit!=="object")b.pfit={};
        if(!b.pfit.r||typeof b.pfit.r!=="object")b.pfit.r={};
        b.pfit.r[id]=before.pfit.r[id];
      }
    }
  }
  const o=b.lf?.own;
  if(o&&typeof o==="object"){
    if("h" in o)o.h&=~(1<<24);
    if("h1" in o)o.h1&=~2;
    if("h2" in o)o.h2&=~6;
  }
  if(!Array.isArray(l))return;
  if(l.length>19)l.length=19;
  const id=l[1],k="h"+Math.floor((id-25)/30);
  if(!oldCut(id)&&(!annieCuts.has(id)||!((o?.[k]|0)&(1<<((id-25)%30)))))l[1]=1;
}
function annieView(full,modern){
  if(!full)return null;
  annieSave(full);
  if(modern||!annieCuts.has(full.me?.look?.[1]))return full;
  const look=full.me.look.slice();look[1]=1;
  return {...full,me:{...full.me,look}};
}
const coutureKey=uid=>`)
  sub('full: F ? F.full : null, at: F ? F.at : 0, prism, couture,','full: annieView(F?.full,url.searchParams.get("hair")==="256"), at: F ? F.at : 0, prism, couture,')
  sub('coutureSave(F?.full,couture);\n      try { /* (11/30','coutureSave(F?.full,couture);\n      annieSave(full,F?.full,b.hair256!==1);\n      try { /* (11/30')
  sub('used: "server", full: F.full,','used: "server", full: annieView(F.full,b.hair256===1),')
  sub('if(style&&!owns(style))p.l[3]=3;',`if(style&&!owns(style))p.l[3]=3;
  const l=p.l;
  if(Array.isArray(l)&&l.length>1){
    const id=l[1]===1&&l.length===20?l[19]:l[1];
    if(l.length>19)l.length=19;
    if(annieCuts.has(id)){l[1]=1;l[19]=id;}
    else if(!oldCut(l[1]))l[1]=1;
  }`)
  return w
}
module.exports.worker=worker
