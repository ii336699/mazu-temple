'use strict'
/* Called after hearth. Furniture indices are persisted in room layouts. */
const vm=require('node:vm')
module.exports=h=>{
  const start=h.indexOf("ROOMX=(()=>{"),end=h.indexOf("const LAMPM={};",start)
  if(start<0||end<=start)throw Error("Missing room inventory")
  const ids=vm.runInNewContext(h.slice(start,end)+"return FURN.map(f=>f.id);})();",{window:{}},{timeout:3000})
  if(ids[506]==="ny27lamp"&&h.includes("function ny27LampFrame("))return h
  if(ids.length!==506||ids[505]!=="kit_tub"||ids.includes("ny27lamp"))throw Error("Recheck the New Year lamp's save index")
  function H(a,b,n=1){
    const parts=h.split(a)
    if(parts.length!==n+1)throw Error("NY27 lamp anchor "+(parts.length-1)+"/"+n+" "+a.slice(0,65))
    h=parts.join(b)
  }
  H("const LAMPM={};",`
/* ny27lamp. The chair's grant, never imported room.inv, controls ownership.
   Keep the same existing post-HSTART layout import guards as the other recent furnishings. */
const NY27L=FURN.push({id:"ny27lamp",n:"火樹銀花煙火燈",c:"lamp",src:"ny27",p:0,k:0,
 w:.582,h:.84412,d:.558,small:true,wall:false,hide:false,top:0,ly:.58,lx:.018})-1;
const ny27LampOwn=()=>Number(CoutureGift.has("ny27lamp"));
/* Share the room's fixed point-light pool. Each instance has its own glow materials
   and spark buffer. A switched-off lamp does no per-frame particle work. */
const ny27Lights=new Map();
function ny27LampMount(g,t){
 const scene=g.children[0].children[0],fx=window.NY27.createLampFX(T,scene);
 if(fx.light.parent)fx.light.parent.remove(fx.light);
 const sparks=scene.getObjectByName("NewYear_Sparks");
 if(sparks)sparks.raycast=()=>{};
 ny27Lights.set(g,{fx,t,on:null,sparks:null});
}
function ny27LampFrame(now,force=false){
 for(const state of ny27Lights.values()){
   const on=!!state.t[6],sparks=on&&state.t[7]!==1;
   if(on!==state.on||sparks!==state.sparks||(!force&&sparks)){
     state.on=on;state.sparks=sparks;state.fx.update(now,on,sparks);
   }
 }
}
function ny27LampFree(){
 for(const state of ny27Lights.values())state.fx.dispose();
 ny27Lights.clear();
}
const LAMPM={};`)
  H('const invN=i=>','const invN=i=>FURN[i]?.id==="ny27lamp"?ny27LampOwn():')
  H('maxOwn=F=>F?.homeKit?', 'maxOwn=F=>F?.id==="ny27lamp"?1:F?.homeKit?')
  H('RM.giveF=(i,n)=>{ if(!FURN[i]||','RM.giveF=(i,n)=>{ if(FURN[i]?.id==="ny27lamp"||!FURN[i]||')
  H('RM.grantId=id=>{if(', 'RM.grantId=id=>{if(id==="ny27lamp"||')
  H('RM.freeN=id=>{if(', 'RM.freeN=id=>{if(id==="ny27lamp"||')
  H('RM.ownId=id=>{ ', 'RM.ownId=id=>{ if(id==="ny27lamp")return !!ny27LampOwn();')
  H('FURN[j].homeKit||FURN[j].held?invN(j)>0', 'j===NY27L||FURN[j].homeKit||FURN[j].held?invN(j)>0')
  H('(!f.gift||invN(i)>0)&&(s.inv[i]|0)>kept.filter','(!f.gift||invN(i)>0)&&(i===NY27L?invN(i):(s.inv[i]|0))>kept.filter')
  H('f.c!=="pt"&&f.src!=="hill59"','f.c!=="pt"&&f.src!=="hill59"&&f.id!=="ny27lamp"')
  H('const fThumb=f=>','const fThumb=f=>f.id==="ny27lamp"?"/ny27/lamp.webp":')
  H('if(f.hk||f.c==="noel")return cb(fThumb(f))', 'if(f.id==="ny27lamp"||f.hk||f.c==="noel")return cb(fThumb(f))')
  H('f.hk||f.c==="noel"?";background-size:cover','f.id==="ny27lamp"||f.hk||f.c==="noel"?";background-size:cover',2)
  H('const sheet=F=>F.hk||F.c==="noel"?','const sheet=F=>F.id==="ny27lamp"||F.hk||F.c==="noel"?')
  H('if(F.c==="lamp"){ done({scene:lampMake(F)}); return; }',`if(F.id==="ny27lamp"){
   window.NY27.load("lamp").then(sc=>{
     if(GL[F.id]!==m)return;
     /* modelsFree disposes the room's copy. Do not touch NY27's source meshes. */
     sc.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=o.material.clone();o.userData.km=1;o.material.userData.noSnow=1;}});
     done({scene:sc});
   }).catch(e=>{fail();console.warn("火樹銀花桌燈",e);if(R&&V)toast("桌燈載入失敗，請重新進入房間",2600);});
   return;
 }
 if(F.c==="lamp"){ done({scene:lampMake(F)}); return; }`)
  H('g.userData.ready=1;if(F.gift)cozyAttach(g,F);', 'g.userData.ready=1;if(F.id==="ny27lamp")ny27LampMount(g,t);if(F.gift)cozyAttach(g,F);')
  H('hFreeTint(D.fg);cozyRelease(D);','ny27LampFree();hFreeTint(D.fg);cozyRelease(D);',2)
  H('const its=ST().it, on=[]; its.forEach(', 'const its=ST().it, on=[]; ny27LampFrame(performance.now()*.001,true);its.forEach(')
  H('cozyFrame(D,performance.now()*.001);renderer.render(D.S,c);', 'cozyFrame(D,performance.now()*.001);ny27LampFrame(performance.now()*.001);renderer.render(D.S,c);')
  H('sp.material.opacity=F.node==="RockMoon"?.26:', 'sp.material.opacity=F.id==="ny27lamp"?.20:F.node==="RockMoon"?.26:')
  H('${hOptions(t)}',`\${FURN[t[0]].id==="ny27lamp"?\`<div class="rm-row"><button class="shx-btn alt" id="nyLampSwitch">\${t[6]?"關燈":"開燈"}</button><button class="shx-btn alt" id="nyFireSwitch" aria-pressed="\${t[7]!==1}">\${t[7]===1?"開啟煙火":"關閉煙火"}</button></div>\`:""}\${hOptions(t)}`)
  H('const off=$r("#uOff");',`if(t&&FURN[t[0]].id==="ny27lamp"&&!RM.visit){
      const toggle=i=>{t[i]=t[i]?0:1;hSave();lampsApply();drawU();};
      $r("#nyLampSwitch").onclick=()=>toggle(6);
      $r("#nyFireSwitch").onclick=()=>toggle(7);
    }
    const off=$r("#uOff");`)
  return h
}
