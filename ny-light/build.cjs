'use strict';
// Client changes only. Apply to the standalone map and the assembled game alike.
const fs = require('node:fs');
const shore = require('./fw-shore.cjs');
const town = require('./fw-town.cjs');
const moon = require('./fw-moon.cjs');
const read = path => fs.readFileSync('public/'+path, 'utf8');
const marker = '/* ny27:show-lights */';
let html=read('index.html');
if(html.includes(marker)) process.exit(0);
function edit(before,after) {
  if(html.split(before).length!==2) throw Error('NY27 lighting anchor changed: '+before.slice(0,70));
  html=html.replace(before,()=>after);
}

for(const [oldName,name] of [
  ['全廟煙火','眾神歡慶'],['糖果大街','齊迎新年'],['海上花','海上之花'],['火山與四季','春神與山']
]) edit('跨年・'+oldName,'跨年・'+name);
edit('["海上花",13]','["海上之花",13]');
edit('00:00 全廟','00:00 天后宮');
edit('${q[2]}</button>`).join("")}</div><div class="r">${PT[ar]', '${q[2]}${q[0]==="M"?"":"<br>"+FW_SHOWS[q[1]].n.slice(3)}</button>`).join("")}</div><div class="r">${PT[ar]');
edit('#nyt .r.a button{flex:1 1 30%}', '#nyt .r.a button{flex:1 1 30%;font-size:14px;line-height:1.32;white-space:normal}#nyt{max-height:85vh;overflow:auto}');

// Follow the local programme through its countdown and the engine's last three
// seconds of trails. Outside the venue and after disposal, leave the map alone.
const anchor='const FWSKY=';
edit('return FW.on||(NYF.on&&FW.pendingAt>0);', 'return NYF.on?!!NYF.api:FW.on;');
edit('get pendingAt(){ return FW.pendingAt; }','get pendingAt(){ return NYF.on&&!NYF.api?0:FW.pendingAt; }');
edit(anchor,marker+`
const NYLight27=window.NYLight27={S:0,W:0,M:0,T:false,original:false};
function nyLightStep27(dt){
  const L=NYLight27;
  const active=NYF.on&&NYF.api&&!L.original&&nyOut();
  const k=active&&nyHere()?NYF.k:"";
  L.T=!!(active&&NYF.k==="T");
  const ramp=Math.min(.1,Math.max(0,dt))*1.75;
  L.S=k==="S"?Math.min(1,L.S+ramp):0;
  L.W=k==="W"?Math.min(1,L.W+ramp):0;
  L.M=k==="M"?Math.min(1,L.M+ramp):0;
}
`+anchor);
edit('  // The frame hooks below belong to the world and always run.', '  nyLightStep27(dt);\n  // The frame hooks below belong to the world and always run.');
edit('return NYF.on&&(NYF.k==="T"||nyHere())&&(FW.on||FW.pendingAt>0)?.8:0;',
     'return NYF.on&&NYF.api&&(NYF.k==="T"||nyHere())?.8+.185*(NYLight27.S+NYLight27.W):0;');
// The normal stage flag hides just the countdown arch. At the coast and
// in town pause the nearby decorative lanterns, including batches built later.
edit('const stage=!!(OP?.on||PT?.on);','const stage=!!(OP?.on||PT?.on||NYLight27.T);');
edit('nyScene27.step(dt,camera,x,z,night,{active,stage,', 'nyScene27.step(dt,camera,x,z,night,{active:active&&!NYLight27.S&&!NYLight27.W,stage,');

// The current phase, weather and camera are evaluated first. Scale direct
// and sky lighting only while drawing. Keep light counts and shaders stable.
edit('gw.add(amb,sun,sun.target);\n    const sky35=', 'gw.add(amb,sun,sun.target); M.nyLights27={amb,sun,fog:new T.Color()};\n    const sky35=');
const draw='  const draw35=(s,c)=>M.zone?.staticView35?M.zone.staticView35.draw(c,renderer.shadowMap,()=>R0(s,c)):R0(s,c);';
edit(draw,draw.replace('const draw35=', 'const sceneDraw27=')+`
  function draw35(s,c){
    const dark=.937*NYLight27.S+.89*NYLight27.W, lights=M.nyLights27;
    if(!dark||!lights||lights.drawing) return sceneDraw27(s,c);
    const {amb,sun,fog}=lights, a=amb.intensity, b=sun.intensity, haze=s.fog?.color;
    lights.drawing=true;
    try{
      amb.intensity=a*(1-dark);
      sun.intensity=b*(1-dark);
      if(haze){ fog.copy(haze); haze.multiplyScalar(1-.94*dark); }
      return sceneDraw27(s,c);
    }finally{
      if(haze) haze.copy(fog);
      amb.intensity=a; sun.intensity=b; lights.drawing=false;
    }
  }`);

// Only available through the existing local show selector on the test site.
edit('document.body.append(box,op);',`const compare=document.createElement("button");
  compare.id="nytCompare27"; compare.textContent="看調整前";
  compare.style.cssText="position:fixed;bottom:calc(env(safe-area-inset-bottom) + 10px);left:10px;z-index:60;min-height:42px;padding:0 13px;border-radius:999px;border:1px solid var(--gold-soft);background:rgba(24,8,10,.7);color:var(--gold);font-size:15px";
  compare.onclick=()=>{const L=NYLight27; L.original=!L.original;compare.textContent=L.original?"看調整後":"看調整前";};
  op.addEventListener("click",()=>{NYLight27.original=false; compare.textContent="看調整前";});
  document.body.append(box,op,compare);`);
edit('#nytOpen[hidden]{display:none}', '#nytOpen[hidden],#nytOpen[hidden]+#nytCompare27{display:none}');

// The classic map uses different lights. dayNight() rewrites the three
// intensities and the haze from the current clock on every update.
edit('if(!window.MZ_MAPX?.zone||sky.parent===scene)sky.position.copy',`if(!MAPON&&sunLight&&(NYLight27.S||NYLight27.W)){
    const d=.937*NYLight27.S+.89*NYLight27.W;
    sunLight.intensity*=1-d;
    if(ambLight)ambLight.intensity*=1-d;
    if(hemiLight)hemiLight.intensity*=1-d;
    scene.fog.color.multiplyScalar(1-.94*d);
  }
  if(!window.MZ_MAPX?.zone||sky.parent===scene)sky.position.copy`);
edit('const LB=km("#fff4c8",{emissive:"#ffd98a",emissiveIntensity:.9});',
     'const LB=KM.cafe27=km("#fff4c8",{emissive:"#ffd98a",emissiveIntensity:.9});');
edit('NT.U.uT.value+=dt; wTick(dt);','NT.U.uT.value+=dt; wTick(dt); if(KM.cafe27)KM.cafe27.emissiveIntensity=.9*(1-NYLight27.S);');
// NT.tick powers the glass and bulbs on the classic map. The lighthouse
// and its sweep have separate materials and continue to use the night clock.
edit('NM.lamp.emissiveIntensity=.35+night*1.6; NM.glow.emissiveIntensity=.9+night*2;',
     'NM.lamp.emissiveIntensity=(.35+night*1.6)*power; NM.glow.emissiveIntensity=(.9+night*2)*power;');
edit('uniform float uNight; varying vec3 vW; varying vec3 vL; float sx(float z)',
     'uniform float uNight,nySea27; varying vec3 vW; varying vec3 vL; float sx(float z)');
edit('c+=sp*.8; { vec3 V=normalize(cameraPosition-vW)', 'c+=sp*.8; c*=1.-.84*nySea27; { vec3 V=normalize(cameraPosition-vW)');
edit('m.renderOrder=2; m.userData.keep=1; m.userData.own=1; m.raycast=()=>{}; C.g.add(m); }\n/* glitter rising',
     'if(m.material.uniforms)m.material.uniforms.nySea27={get value(){return window.NYLight27?.S||0}};\n  m.renderOrder=2; m.userData.keep=1; m.userData.own=1; m.raycast=()=>{}; C.g.add(m); }\n/* glitter rising');

const changes=[
  ['index.html',town(moon(shore(html)))],
  ['v35/moon67/moon.js',moon.moon(read('v35/moon67/moon.js'))],
  ['v35/town/ocean.js',shore.ocean(read('v35/town/ocean.js'))],
  ['v35/town/strand.js',shore.strand(read('v35/town/strand.js'))]
];
for(const [path,source] of changes) fs.writeFileSync('public/'+path,source);
console.log('NY27 show lighting installed');
