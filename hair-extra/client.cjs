'use strict'
// Append real models only. Old inventory codes do not carry new account grants.
module.exports=function client(h,more){
  function sub(a,b,count=1){
    if(h.split(a).length!==count+1) throw Error('Hair client anchor: '+a.slice(0,85))
    h=h.split(a).join(b)
  }
  const names=h.match(/const HAIRS=(\[.*?\]);/)[1]
  const old=JSON.parse(names), colors=h.match(/const HAIR3_AVG=(\[.*?\]), HAIR8_AVG/)[1]
  if(old.length!==64||!old[63].startsWith('C6 ')||JSON.parse(colors).length!==18||!h.includes('["h",33]'))throw Error('Expected original slots through C6')
  // Keep gaps in both persisted IDs and gift keys. Neither slot may alias another style.
  if(!old[49].endsWith(' A4')||!old[56].endsWith(' B5'))throw Error('Unexpected A/B order')
  old[49]=old[56]=null
  sub('const HAIRS='+names+';', 'const HAIRS='+JSON.stringify(old.concat(more))+';')
  sub('const HAIR3_AVG='+colors+',','const HAIR3_AVG='+JSON.stringify(JSON.parse(colors).concat(more.map((n,i)=>!n?null:i<22?'#1c37b2':i===24?'#3a1521':'#463021')))+',')
  const a=h.indexOf('const isHairC='), b=h.indexOf('function localHairC(',a)
  if(a<0||b<a)throw Error('Missing C permissions')
  sub(h.slice(a,b),String.raw`/* hair-extra:client-1 */
const validHair=v=>Number.isInteger(v)&&v>=0&&v<HAIRS.length&&HAIRS[v]!=null;
const isHairC=v=>v>=58&&validHair(v);
const isHairCGift=k=>/^hst/.test(k)&&(!/^hst(?:0|[1-9]\d*)$/.test(k)||!validHair(25+Number(k.slice(3)))||Number(k.slice(3))>=33);
const hairGrantSet=new Set();
function hairReceive(ids,reset=false){
  if(!Array.isArray(ids)&&!reset)return;
  hairGrantSet.clear();
  for(const k of Array.isArray(ids)?ids:[])if(/^hst(?:39|[45]\d|60|63|64)$/.test(k))hairGrantSet.add(25+Number(k.slice(3)));
}
function canWearHairC(v){
  if(!validHair(v))return false;
  if(v<58||me.sp)return true;
  if(v>=64)return hairGrantSet.has(v);
  return !!((bag.lf?.own?.h1|0)&(1<<(v-55)));
}
/* Keep old snapshots and remote clients on a harmless fallback. */
function hairWire(l){
  if(validHair(l[1])&&l[1]<64)return l;
  const out=l.slice(0,19);out[1]=1;
  if(validHair(l[1]))out[19]=l[1];
  return out;
}
function hairRead(l){
  if(!Array.isArray(l)||l[1]==null)return 0;
  if(l[1]===1&&l.length===20&&l[19]>=64&&validHair(l[19]))return l[19];
  return validHair(l[1])?l[1]:1;
}
`)
  sub('CoutureGift.receive(j.couture,true);SAVE.on=true;', 'CoutureGift.receive(j.couture,true);hairReceive(j.couture,true);SAVE.on=true;')
  sub('const changed=CoutureGift.receive(couture,accountChange)','hairReceive(couture,accountChange); const changed=CoutureGift.receive(couture,accountChange)')
  sub('if(SilkV2.shopStyle(out[3])','out[1]=hairRead(l); if(SilkV2.shopStyle(out[3])')
  sub('function premOwned(i,n){ if(me.sp)', 'function premOwned(i,n){ if(i===1&&!validHair(n))return false; if(me.sp)')
  sub('i<HAIRS.length;i++) FIT2["hr"+i]={};','i<HAIRS.length;i++) if(validHair(i))FIT2["hr"+i]={};')
  sub('Array.from({length:HAIRS.length-25},(_,i)=>25+i)', 'Array.from({length:HAIRS.length-25},(_,i)=>25+i).filter(validHair)')
  sub("hat=0,gain=null){const g=new T.Group();g.name='hair-'+v;", "hat=0,gain=null){if(!validHair(v))v=1;const g=new T.Group();g.name='hair-'+v;")
  sub('for(let v=25;v<HAIRS.length;v++) o.push([v-25,','for(let v=25;v<HAIRS.length;v++) if(validHair(v))o.push([v-25,')
  sub('put(hasBit(o[ownKey(k,q)],q%30)?1:0,1);', 'put((k!=="h"||validHair(q+25))&&hasBit(o[ownKey(k,q)],q%30)?1:0,1);')
  sub('if(get(1)){ const kk=ownKey(k,q);','if(get(1)&&(k!=="h"||validHair(q+25))){ const kk=ownKey(k,q);')
  sub('if(i===1) return n<25||ownHas(b,"h",n-25);','if(i===1) return n>=64?canWearHairC(n):n<25||ownHas(b,"h",n-25);')
  sub('if((i===1&&isHairC(n))||j<0','if((i===1&&(!validHair(n)||n>=46))||j<0')
  sub('if(i<0||25+i>=HAIRS.length)','if(!Number.isInteger(i)||i<0||!validHair(25+i)||(i>=39&&!canWearHairC(i+25)))')
  sub('const gxOf=k=>{ const m=',String.raw`const gxOf=k=>{ if(/^hst/.test(k)&&!/^hst(?:0|[1-9]\d*)$/.test(k))return null; const m=`)
  sub('A、B、C 系列是主委送的','A、B、C、M、F 系列是主委送的')
  sub('qi.disabled=PrismGift.known(v);','qi.disabled=PrismGift.known(v)||/^hst/.test(v);')
  sub('PrismGift.known(GIFT_S.k)||','PrismGift.known(GIFT_S.k)||/^hst/.test(GIFT_S.k)||')
  sub('PrismGift.known(GIFT_X)||','PrismGift.known(GIFT_X)||/^hst/.test(GIFT_X)||')
  sub('const what=g.kind==="x"&&g.k==="ny27pack"?', 'const what=g.kind==="x"&&/^hst/.test(g.k)&&Number(g.k.slice(3))>=39?esc(giftXName(g.k))+"<br><small>請到換造型的「髮型」選用</small>":g.kind==="x"&&g.k==="ny27pack"?')
  sub('e.n.toLowerCase().includes(q)||e.cat.toLowerCase().includes(q)', 'e.n.toLowerCase().includes(q)||e.cat.toLowerCase().includes(q)||(/^hst/.test(e.k)&&q==="#"+(25+Number(e.k.slice(3))))')
  sub('hit.slice(0,60)','hit.slice(0,96)')
  sub('hit.length>60','hit.length>96')
  sub('hit.length-60','hit.length-96')
  sub('async function giftGo(g){','async function giftGo(g){ if(g.kind==="x"&&/^hst/.test(g.k)&&Number(g.k.slice(3))>=39){if(!me.sp||!NET_ME())return toast("請由主委連線後贈送");g.n=1;}')
  sub('if(prism&&j.duplicate)return','if(j.duplicate&&/^hst/.test(g.k))return toast("這位玩家已擁有這款髮型");if(prism&&j.duplicate)return')
  sub('L.listMiss=()=>{ const out=[], X=giftIndex(),','L.listMiss=()=>{ const out=[], X=giftIndex();for(let i=64;i<HAIRS.length;i++)if(validHair(i)&&!X.some(q=>q.t==="x"&&q.k==="hst"+(i-25)))out.push("髮型："+HAIRS[i]);const')
  // Match existing gift-only behavior. Preserve the legacy LIFE bit counts.
  sub('put(1,4); for(let i=0;i<13;i++) put((me.look[i]||0)&31,5);',
    'const baseHair=hairWire(me.look)[1]; put(1,4); for(let i=0;i<13;i++) put((i===1?baseHair:me.look[i]||0)&31,5);')
  sub('put(((me.look[1]|0)>>5)&1,1);','put((baseHair>>5)&1,1);')
  // Empty flags must precede any extension. A 48-bit record stays clear of
  // the old55 37..43-bit heuristic, including custom black and both head types.
  sub('if(!Dye55.custom(me.look[14])&&Math.ceil(bits.length/8)*8-at55>=25)',`{
    const id=me.look[1];
    if(id>=64&&validHair(id)){
      if(!(me.look[18]>0)){
        if(!extra256(bag)){ if(!(me.look[15]>0))put(0,1); put(0,1); }
        put(0,1);
      }
      put(0x485201,24); put(id,8); put(255-id,8); put(0xa5,8);
    }
    function extra256(b){ const o=b.lf?.own||{};return ((o.e1>>>28)&3)||(o.e2&32767); }
  }
  if(!Dye55.custom(me.look[14])&&Math.ceil(bits.length/8)*8-at55>=25)`)
  sub('  return {look,coins:',`  if(bits.length-p>7){
    if(bits.length-p<48||bits.length-p>55||get(24)!==0x485201)return null;
    const id=get(8);
    if(look[1]!==1||id<64||id>=HAIRS.length||get(8)!==255-id||get(8)!==0xa5||bits.slice(p).some(Boolean))return null;
    look[1]=validHair(id)?id:1;
  }
  if(look[1]===49||look[1]===56)look[1]=1;
  return {look,coins:`)
  const wire=h.match(/,l:(\(CoutureGift\.fixed\(me\.look\[3\]\).*?:me\.look),x:\+PG/)[1]
  sub(',l:'+wire+',x:+PG',',l:hairWire('+wire+'),x:+PG')
  sub('l:me.look,eq:myEq()', 'l:hairWire(me.look),eq:myEq()',5)
  sub('cl:me.look,ce:myEq()', 'cl:hairWire(me.look),ce:myEq()',2)
  sub('RPA.set(id,a); }','RPA.set(id,a); } else { const next=sanitizeLook(pr.l,pr.q===1); if(String(next)!==String(a.look))a.setLook(next); }')
  sub('"/save?s=1"','"/save?s=1&hair=256"')
  sub('full:{bag,me}', 'hair256:1,full:{bag,me}',3) // 第三處是雲湖茶券兌換前的存檔
  return h
}
