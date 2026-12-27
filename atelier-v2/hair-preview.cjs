// Fixed-colour looks for audio-fix only. No currency, ownership bits or gifts are needed.
module.exports = function addHairPreview(H, h) {
  const names = [
    'C1 栗棕碎髮','C2 奶茶中分','C3 靛藍銀挑染','C4 蜜金低馬尾','C5 霧紫層次長髮','C6 櫻粉短捲',
    'D1 淡紫波浪','D2 莓紫齊瀏海','D3 玫粉雙辮','D4 蜜桃高馬尾','D5 葡萄紫長髮','D6 霧藍翹短髮',
    'E1 栗棕飛翹','E2 銀白側分','E3 暮紫低馬尾','E4 銀白刺髮','E5 紫焰側捲','E6 奶茶碎瀏海',
    'F1 蜜桃波浪','F2 莓紫盤髮','F3 櫻粉雙捲','F4 葡萄翹尾','F5 霧藍短捲','F6 玫瑰編髮'
  ]
  const old = JSON.parse(h.match(/const HAIRS=(\[.*?\]);/)[1])
  if(old.length !== 58 || old[57] !== '✂️ B6') throw Error('Preview hair IDs 58..81 no longer available')
  H('"✂️ B6"];', '"✂️ B6",'+names.map(n=>JSON.stringify(n)).join(',')+'];')
  H('HAIR3_N=12;', 'HAIR3_N=HAIRS.length-HAIR3_AT; const previewHair=n=>n>=58&&n<HAIRS.length;')
  H('GLB_FILE={hats8:"hats8b"}', 'GLB_FILE={hats8:"hats8b","hair3-2":"hair3-tianhou6","hair3-3":"hair3-tianhou-d","hair3-4":"hair3-tianhou-e","hair3-5":"hair3-tianhou-f"}')
  H('i<46+12;i++) FIT2', 'i<HAIRS.length;i++) FIT2')
  H('length:21+12},(_,i)=>25+i', 'length:HAIRS.length-25},(_,i)=>25+i')
  H('if(i===1) return n<25||ownHas', 'if(i===1) return n<25||previewHair(n)||ownHas')
  H('owned2=(k,n)=>me.sp||ownHas(k,n)', 'owned2=(k,n)=>me.sp||(k==="h"&&previewHair(n+25))||ownHas(k,n)')
  H('if(i===1&&n>0){ draftLook[2]=HAIR_PRESET_COLOR[n]', 'if(i===1&&n>0&&!previewHair(n)){ draftLook[2]=HAIR_PRESET_COLOR[n]')
  H('if(i===1&&n>0) l[2]=HAIR_PRESET_COLOR[n]', 'if(i===1&&n>0&&!previewHair(n)) l[2]=HAIR_PRESET_COLOR[n]')
  H('✂️ 的款式到美容院剪（A、B 系列是主委送的）。','C、D、E、F 系列可直接試戴，保留原本髮色。✂️ 的款式到美容院剪（A、B 系列是主委送的）。')
  H('if(k==="h") body=`<h4 style="margin:10px 0 4px">髮色', 'if(k==="h") body=`<h4 style="margin:10px 0 4px">新髮型試戴（固定髮色）</h4>${salonRows("h",58,HAIRS.length)}<h4 style="margin:10px 0 4px">髮色')
  H('for(let v=25;v<HAIRS.length;v++) o.push([v-25,', 'for(let v=25;v<HAIRS.length;v++) if(!previewHair(v)) o.push([v-25,')
  require("./head-v2.cjs")(H) // This module already runs inside the audio-fix guard in build.cjs.

  // Keep the first six hair bits in place. IDs 64–81 append a high bit
  // after the head ID, emitting a round head explicitly when necessary.
  H('else if(me.look[18]) put(0,1); if(me.look[18]){ put(0,1); put(1,1); put(me.look[18],2); }',
    'else if(me.look[18]||me.look[1]>=64) put(0,1); if(me.look[18]||me.look[1]>=64){ put(0,1); put(1,1); put(me.look[18]|0,2); if(me.look[1]>=64) put(1,1); }')
  H('if(bits.length-p>=4&&!get(1)&&get(1)) look[18]=Math.min(HEADS.length-1,get(2));',
    'if(bits.length-p>=4&&!get(1)&&get(1)){ look[18]=Math.min(HEADS.length-1,get(2)); if(p<bits.length&&get(1)&&look[1]+64<HAIRS.length) look[1]+=64; }')
}
