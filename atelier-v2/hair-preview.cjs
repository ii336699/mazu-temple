// Six fixed-colour looks for audio-fix only. They use the last six IDs
// in the 6-bit hair slot. No currency, ownership bits or gifts are needed.
module.exports = function addHairPreview(H, h) {
  const names = ['C1 栗棕碎髮','C2 奶茶中分','C3 靛藍銀挑染','C4 蜜金低馬尾','C5 霧紫層次長髮','C6 櫻粉短捲']
  const old = JSON.parse(h.match(/const HAIRS=(\[.*?\]);/)[1])
  if(old.length !== 58 || old[57] !== '✂️ B6') throw Error('Preview hair IDs 58..63 no longer available')
  H('"✂️ B6"];', '"✂️ B6",'+names.map(n=>JSON.stringify(n)).join(',')+'];')
  H('HAIR3_N=12;', 'HAIR3_N=HAIRS.length-HAIR3_AT; const previewHair=n=>n>=58&&n<HAIRS.length;')
  H('GLB_FILE={hats8:"hats8b"}', 'GLB_FILE={hats8:"hats8b","hair3-2":"hair3-tianhou6"}')
  H('i<46+12;i++) FIT2', 'i<HAIRS.length;i++) FIT2')
  H('length:21+12},(_,i)=>25+i', 'length:HAIRS.length-25},(_,i)=>25+i')
  H('if(i===1) return n<25||ownHas', 'if(i===1) return n<25||previewHair(n)||ownHas')
  H('owned2=(k,n)=>me.sp||ownHas(k,n)', 'owned2=(k,n)=>me.sp||(k==="h"&&previewHair(n+25))||ownHas(k,n)')
  H('if(i===1&&n>0){ draftLook[2]=HAIR_PRESET_COLOR[n]', 'if(i===1&&n>0&&!previewHair(n)){ draftLook[2]=HAIR_PRESET_COLOR[n]')
  H('if(i===1&&n>0) l[2]=HAIR_PRESET_COLOR[n]', 'if(i===1&&n>0&&!previewHair(n)) l[2]=HAIR_PRESET_COLOR[n]')
  H('✂️ 的款式到美容院剪（A、B 系列是主委送的）。','C1～C6 可直接試戴，保留原本髮色。✂️ 的款式到美容院剪（A、B 系列是主委送的）。')
  H('if(k==="h") body=`<h4 style="margin:10px 0 4px">髮色', 'if(k==="h") body=`<h4 style="margin:10px 0 4px">新髮型試戴（固定髮色）</h4>${salonRows("h",58,HAIRS.length)}<h4 style="margin:10px 0 4px">髮色')
  H('for(let v=25;v<HAIRS.length;v++) o.push([v-25,', 'for(let v=25;v<HAIRS.length;v++) if(!previewHair(v)) o.push([v-25,')
  require("./head-v2.cjs")(H) // This module already runs inside the audio-fix guard in build.cjs.
}
