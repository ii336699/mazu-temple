'use strict';
module.exports=h=>{
  function patch(a,b){
    if(h.indexOf(a)<0||h.indexOf(a)!==h.lastIndexOf(a))throw Error("Town patch anchor "+a);
    h=h.replace(a,()=>b);
  }
  // The tower, pavilion, red lanterns and store interiors use four separate
  // shader hooks in v35/town/facades.js. A few also glow at phase zero.
  patch('const injLook=(m,sh)=>{',String.raw`// 「齊迎新年」只暫停照明，店家營業、住宅外觀與日夜時間都照常更新。
const townPower27=()=>1-(window.NYLight27?.W||window.NYLight27?.S||0);
const townPowerUniform27={get value(){return townPower27();}};
function townShader27(sh){
  const u=sh.uniforms;
  if(u.townPower27||!(u.paperLight22||u.lit38||u.light8||u.parkLight))return;
  u.townPower27=townPowerUniform27;
  sh.fragmentShader="uniform float townPower27;\n"+sh.fragmentShader.replace("#include <lights_physical_fragment>",
    "totalEmissiveRadiance*=townPower27;\n#include <lights_physical_fragment>");
}
const injLook=(m,sh)=>{`);
  patch('injF(me,sh); injLook(me,sh);','injF(me,sh); injLook(me,sh); townShader27(sh);');
  // Apply to the existing house uniforms and both instanced door-light batches
  // after every frame() call. That method resets them even with a still camera.
  patch('H.setLite(!!Q.phone); H.lots()',`H.nyLamps27=["住宅・門口的光","住宅・門燈光暈"].map(n=>H.group.getObjectByName(n)).filter(Boolean);
      H.setLite(!!Q.phone); H.lots()`);
  patch('M.hmAt))) renderer.shadowMap.needsUpdate=true;',`M.hmAt))) renderer.shadowMap.needsUpdate=true;
        const power=townPower27(),H=M.homes;
        if(power<1){
          H.env.lamp.value*=power;
          for(const o of H.nyLamps27){ if(!power)o.visible=false; else if(o.visible)o.material.opacity*=power; }
        }`);
  patch('l.color.copy(q.color); l.intensity=q.intensity;', 'l.color.copy(q.color); l.intensity=q.intensity*(q===l0?townPower27():1);');
  // Independent of sky phase. Also refresh the 2 s and 250 ms timers right
  // on fade-in/out to avoid a flash in the first or last fireworks shots.
  patch('h.uniforms.night8=NIGHT8;', 'h.uniforms.night8={get value(){return NIGHT8.value*townPower27();}};');
  patch('const sync=()=>{ const Z=M.zone,p=phaseNow(Z);',`let lastTownPower27=1;
  const sync=()=>{ const Z=M.zone,p=phaseNow(Z);
    const power=townPower27();
    if(lastTownPower27!==power){
      lastTownPower27=power;
      window.MZ_TN?.relight27?.();
      window.MZ_SHOP35?.relight27?.();
    }`);
  patch('window.MZ_SHOP35={lamps,moved};','window.MZ_SHOP35={lamps,moved,relight27:tick};');
  patch('l.sign.emissiveIntensity=.12+.55*k;', 'l.sign.emissiveIntensity=(.12+.55*k)*townPower27();');
  patch('v=open?k:0; l.mg.opacity=l.spill*v;', 'v=open?k*townPower27():0; l.mg.opacity=l.spill*v;');
  patch('window.MZ_TN=R;', 'R.relight27=tick; window.MZ_TN=R;');
  patch('const k=NK(); for(const [o,a] of HL)', 'const power=townPower27(), k=NK()*power; for(const [o,a] of HL)');
  patch('lanM.emissiveIntensity=.12+.75*k;', 'lanM.emissiveIntensity=.12*power+.75*k;');
  patch('LP.bm.emissiveIntensity=.1+1.5*k;', 'LP.bm.emissiveIntensity=.1*power+1.5*k;');
  patch('DOORM.opacity=.62+.33*k;', 'DOORM.opacity=.62*power+.33*k; DOORM.visible=power>0;');
  patch('INNL.value=.3+.3*k;', 'INNL.value=.3*power+.3*k;');
  patch('for(const q of INNG) q.emissiveIntensity=.05+.95*k;', 'for(const q of INNG) q.emissiveIntensity=.05*power+.95*k;');
  patch('if(!mix0||cam!==camera) return R0.apply(this,arguments); const k=NK()', 'if(!mix0||cam!==camera||!townPower27()) return R0.apply(this,arguments); const k=NK()');
  patch('(Math.max(hi,1.05+.15*k)-hi)*mix0;', '(Math.max(hi,1.05+.15*k)-hi)*mix0*townPower27();');
  // The strings use additive shaders with a bright core even at daytime.
  patch('}else G.m.uniforms.uN.value=night;',`}else{
      G.m.uniforms.uN.value=night;
      if(G.town27||XMAS.stN?.includes(G)||G===XMAS.bulbs||G===XMAS.tl)G.m.visible=townPower27()>.5;
    }`);
  patch('G.pts.name="聖誕樹燈-"+RB[k];', 'G.town27=k==="w"; G.pts.name="聖誕樹燈-"+RB[k];');
  patch('light(n){for(const [m,a,b] of fill)m.emissiveIntensity=a+n*b}', 'light(n){for(const [m,a,b] of fill)m.emissiveIntensity=(a+n*b)*townPower27()}');
  // Legacy map. Preserve the lighthouse / other uses of the night clock.
  patch('function worldTick(dt){ if(WORLD.neon)', 'function worldTick(dt){ const power=townPower27(); if(WORLD.neon)');
  patch('WORLD.neon.opacity=(.55+', 'WORLD.neon.opacity=power*(.55+');
  patch('if(Math.abs(n-WORLD.nt)>.02){ WORLD.nt=n;', 'if(Math.abs(n-WORLD.nt)>.02||WORLD.power27!==power){ WORLD.nt=n; WORLD.power27=power;');
  for(const s of ['.06+n*.75','n*.9','.35+n*.55','.45+n*.4']) patch('m.emissiveIntensity='+s+'; });','m.emissiveIntensity=('+s+')*power; });');
  patch('s.material.opacity=n*.85; }); (WORLD.lampHeads', 's.material.opacity=n*.85*power; }); (WORLD.lampHeads');
  patch('m.color.set(n>.3?"#fff0c4"', 'm.color.set(n*power>.3?"#fff0c4"');
  patch('INN.glass.emissiveIntensity=.45*_dn.night;', 'const innPower=townPower27(); INN.glass.emissiveIntensity=.45*_dn.night*innPower;');
  patch('m.emissiveIntensity=.9*_dn.night; m.opacity=m.userData.op0+.25*_dn.night;', 'm.emissiveIntensity=.9*_dn.night*innPower; m.opacity=m.userData.op0+.25*_dn.night*innPower;');
  patch('INN.scM.emissiveIntensity=.35+1.3*_dn.night;', 'INN.scM.emissiveIntensity=(.35+1.3*_dn.night)*innPower;');
  patch('for(const g of INN.scG) g.material.opacity=.5*_dn.night;', 'for(const g of INN.scG) g.material.opacity=.5*_dn.night*innPower;');
  patch('l.material.opacity=.35*_dn.night;', 'l.material.opacity=.35*_dn.night*innPower;');
  patch('const v=Math.round(Math.max(0,Math.min(1,(n-.15)/.6))*150)/100;', 'const v=Math.round(Math.max(0,Math.min(1,(n-.15)/.6))*150)/100*townPower27();');
  patch('NT.U.uNight.value=night; if(KM.lampB){ KM.lampB.emissiveIntensity=.5+night*2.2;', 'NT.U.uNight.value=night; const power=townPower27(),lit=night*power; if(KM.lampB){ KM.lampB.emissiveIntensity=.5*power+lit*2.2;');
  patch('KM.lampPool.opacity=Math.min(1,night*.55', 'KM.lampPool.opacity=Math.min(1,lit*.55');
  patch('KM.lampHalo.opacity=night*.8;', 'KM.lampHalo.opacity=lit*.8;');
  patch('KM.lampAir.opacity=night*.22;', 'KM.lampAir.opacity=lit*.22;');
  patch('KM.w1.emissiveIntensity=night*.9;', 'KM.w1.emissiveIntensity=lit*.9;');
  patch('KM.w0.emissiveIntensity=night*.25;', 'KM.w0.emissiveIntensity=lit*.25;');
  patch('KM.lan.emissiveIntensity=.4+night*1.6;', 'KM.lan.emissiveIntensity=.4*power+lit*1.6;');
  patch('if(nowS>(TW.slT||0)&&TW.SL', 'const powered27=townPower27()>.5; if((nowS>(TW.slT||0)||TW.powered27!==powered27)&&TW.SL');
  patch('TW.slT=nowS+1000;', 'TW.powered27=powered27; TW.slT=nowS+1000;');
  patch('for(const e of TW.SL){ const o=LIFE.openNow(e.k)?1:0;', 'for(const e of TW.SL){ const o=powered27&&LIFE.openNow(e.k)?1:0;');
  return h;
};
