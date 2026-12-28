/* 衣服的圖（12/28 21:43 主委「又一堆閃退了」）：以前每個人身上都是自己的一張，原稿也一直留在手機記憶體裡，現場二十幾個人就要 60～200 MB。
   現在同款同色的人共用一張；手機上送進顯示晶片後就把原稿放掉（MZREL.redo，臉和木門牌早就這樣），要用時再畫一次；別人的衣服手機上最多 512。 */
const ClothPic=(()=>{
 const live=new Map(),shrink=(c,s)=>{const o=document.createElement('canvas');o.width=o.height=s;const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,s,s);c.width=c.height=0;return o}
 function canvas(cache,max,key,paint,av){
  const cap=Q.phone&&!av.isMe?512:0;if(cap)key+='~'+cap
  let cv=cache.get(key)
  if(!cv){for(const e of live.values())if(e.cv._ck===key){cv=e.cv;break}}
  if(!cv){const make=()=>{const c=paint();return cap&&c.width>cap?shrink(c,cap):c};cv=make();cv._ck=key;cv._make=make}
  cache.delete(key);cache.set(key,cv);if(cache.size>max)cache.delete(cache.keys().next().value)
  return cv
 }
 function take(T,cv){
  let e=live.get(cv)
  if(!e){
   const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;e={cv,tex,n:0};live.set(cv,e)
   if(cv._make&&MZREL.redo&&!cv.__rel){const lo=MZREL.small(cv);MZREL.redo(tex,x=>{const c=cv._make();x.drawImage(c,0,0);c.width=c.height=0});if(cv.__rel)cv.__rel.lo=lo}
  }
  e.n++;return e.tex
 }
 function drop(tex){for(const [cv,e] of live)if(e.tex===tex){if(--e.n<=0){live.delete(cv);if(cv.__rel)cv.__rel.texs.delete(tex);tex.dispose()}return}tex&&tex.dispose()}
 return {canvas,take,drop,live}
})();
// 0..11 are the existing presets. Starting at 16, store the selected sRGB swatch losslessly.
const Dye55=(()=>{
const custom=n=>Number.isInteger(n)&&n>=16&&n<=16777231
const swatches=['原色','#d8343c','#ec7a2c','#e8bf3a','#37ad57','#25a69a','#4aa6e0','#2f4fa8','#9950bc','#ea79ab','#211e28','#fffaf0']
const hues=[null,0,25,48,120,169,202,227,274,324,-1,-2]
const pack=x=>parseInt(x.slice(1),16)+16
const hex=n=>'#'+(n-16).toString(16).padStart(6,'0')
function hsl(x){
 const [r,g,b]=x.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
 const m=Math.min(r,g,b),M=Math.max(r,g,b),d=M-m,l=(M+m)/2
 const h=!d?0:M===r?(g-b)/d:M===g?2+(b-r)/d:4+(r-g)/d
 return [(h*60+360)%360,d?d/(1-Math.abs(2*l-1)):0,l]
}
function rgb(h,s,l){
 const a=s*Math.min(l,1-l)
 return '#'+[0,8,4].map(n=>{const k=(n+h/30+12)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')}).join('')
}
function color(p,t){
 const target=hex(t),[h,s,l]=hsl(target),base=hsl(p[0])[2]
 return p.map((v,k)=>{
  if(!k)return target
  if(k===2||k===5)return v
  const [,sat,L]=hsl(v),diff=L-base
  if(k===3)return rgb(h,s*.53,.055+.31*l)
  if(k===4)return sat<.12?v:rgb(h+19,s*.86,.14+.66*l)
  return rgb(h,s*.82,Math.min(1,Math.max(0,l+Math.max(.08,diff*.7)*(1-l))))
 })
}
function panel(){
 return `<div class="dye55" style="display:grid;gap:6px;font-size:13px;padding:4px 0 7px">
 <div style="display:flex;gap:9px;align-items:center;justify-content:center"><label style="display:flex;align-items:center;gap:6px;margin:0">指定顏色<input type="color" data-rgb style="border:0;padding:0;width:48px;height:29px;background:none"></label><input data-hex aria-label="六位色碼" maxlength="7" spellcheck="false" style="width:94px;font:16px monospace;color:#28251c;background:#fffaf2;border:0;border-radius:7px;padding:4px;text-align:center"><button type="button" data-reset style="font:inherit;padding:5px 9px;border:0;border-radius:9px;background:#f4e6c7;color:#372811">還原</button></div>
 ${['色相','明度'].map((name,k)=>`<label style="display:grid;grid-template-columns:34px 1fr 42px;gap:6px;align-items:center;margin:0;font:inherit">${name}<input data-slider="${k}" type="range" min="0" max="${k?100:359}" style="touch-action:pan-y;appearance:none;width:100%;height:14px;border-radius:10px;margin:6px 0;accent-color:#efb640;background:linear-gradient(90deg,#e43,#ed3,#4d5,#3ec,#45e,#e4d,#e43)"><output></output></label>`).join('')}</div>`
}
function bind(root,original,t,onChange){
 const get=s=>root.querySelector(s),picker=get('[data-rgb]'),field=get('[data-hex]'),reset=get('[data-reset]')
 const hue=get('[data-slider="0"]'),light=get('[data-slider="1"]'),outputs=root.querySelectorAll('output')
 let H,S,L
 function paint(x){
  picker.value=x;field.value=x.toUpperCase();field.setAttribute('aria-invalid','false')
  hue.value=Math.round(H)%360;light.value=Math.round(L*100)
  outputs[0].textContent=hue.value+'°';outputs[1].textContent=light.value+'%'
  light.style.background='linear-gradient(90deg,#000,'+rgb(H,S,.5)+',#fff)'
 }
 function set(value){
  const x=custom(value)?hex(value):swatches[value]&&value?swatches[value]:original
  ;[H,S,L]=hsl(x);paint(x)
 }
 set(t)
 function choose(x){let value=pack(x);set(value);onChange(value)}
 picker.oninput=()=>choose(picker.value)
 field.oninput=()=>{
 const v=field.value.trim().replace(/^#/,'')
 if(/^[a-f0-9]{6}$/i.test(v))choose('#'+v)
 else field.setAttribute('aria-invalid','true')
 }
 field.onblur=()=>paint(picker.value)
 field.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')field.blur()}
 function adjust(){const x=rgb(H,S,L);paint(x);onChange(pack(x))}
 hue.oninput=()=>{H=+hue.value;if(S<.08)S=.65;if(L===0||L===1)L=.5;adjust()}
 light.oninput=()=>{L=+light.value/100;adjust()}
 reset.onclick=()=>{set(0);onChange(0)}
 return set
}
return {panel,bind,custom,color,pack,hex,hsl,rgb,swatches,hues}
})()
