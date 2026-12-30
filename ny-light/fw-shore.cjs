'use strict';
function patch(h,pairs) {
  for (const [a,b] of pairs) {
    if(h.split(a).length!==2)throw Error("Shore patch anchor "+a);
    h=h.replace(a,()=>b);
  }
  return h;
}

module.exports=h=>patch(h,[
  ['l.href="/v35/"+file+".js?v="+(', 'l.href="/v35/"+file+".js?v="+(file==="town/strand"||file==="town/ocean"?"ny27-sh1":'],
  ['const txt=f=>readMap43(B+f+(', 'const txt=f=>readMap43(B+f+(f==="town/strand.js"||f==="town/ocean.js"?"?v=ny27-sh1":'],
]);

module.exports.strand=h=>patch(h,[
  ['function mark(txt,c,x,y,z,w,h){','let cafeSign;\nfunction mark(txt,c,x,y,z,w,h){'],
  ['m.rotation.y=rot;scene.add(m)','m.rotation.y=rot;scene.add(m);cafeSign=m.material'],
  [`function phase(t){
 const dusk=Math.min(t,1),night=Math.max(t-1,0);
 cafeNight.value=T.MathUtils.smoothstep(t,.48,1.43);
 cafeGlow.visible=cafeNight.value>0;cafeGlow.material.opacity=cafeNight.value*.96;`,
   `// 海上之花只收起咖啡座、招牌與地面暖光。燈室、光暈和旋轉光束照常運作。
let cafeLevel=0,shoreDim27=0;
function setShoreDim27(dim){
 shoreDim27=dim;
 cafeNight.value=cafeLevel*(1-dim);
 cafeGlow.visible=cafeNight.value>0;cafeGlow.material.opacity=cafeNight.value*.96;
 cafeSign.opacity=1-.94*dim;
}
function phase(t){
 const dusk=Math.min(t,1),night=Math.max(t-1,0);
 cafeLevel=T.MathUtils.smoothstep(t,.48,1.43);
 setShoreDim27(shoreDim27);`],
  ['return {sand,shore,phase,sweep:sweep15}', 'return {sand,shore,phase,sweep:sweep15,setShoreDim27}'],
]);

module.exports.ocean=h=>patch(h,[
  ['let reflectTime35=-Infinity,reflectPhase35=0;', `const shoreDim27={value:0};
let reflectTime35=-Infinity,reflectPhase35=0,reflectDim27=0;`],
  ['const lightDelta=Math.max(', 'const lightDelta=Math.max(Math.abs(shoreDim27.value-reflectDim27),'],
  ['reflectTime35=t;reflectPhase35=phase;', 'reflectTime35=t;reflectPhase35=phase;reflectDim27=shoreDim27.value;'],
  ['...mirrorInputs35(T),beam22:', '...mirrorInputs35(T),shoreDim27,beam22:'],
  ['uniform vec4 beam22;', 'uniform float shoreDim27;uniform vec4 beam22;'],
  [' // Project the lamp and its rotating cone onto the water from the current',` // Darken the sea before adding the moving lighthouse, moon path and fireworks.
 col=mix(col,.19*col+.28*max(ref-vec3(.22),vec3(0.))*smoothstep(-.2,1.4,b),shoreDim27);
 // Project the lamp and its rotating cone onto the water from the current`],
  ['vec3 reflected=mix(sunshade,ref,.74);','vec3 reflected=mix(sunshade,ref,.74)*(1.-.73*shoreDim27);'],
  ['col=mix(col,seaHaze35,haze35*.98);',`col=mix(col,mix(seaHaze35,vec3(.030,.049,.125),shoreDim27),haze35*.98);
 white*=1.-.81*shoreDim27;`],
  ['const step=(t,defer=false)=>{',`const step=(t,defer=false)=>{
 const dim=window.NYLight27?.S||0;
 if(dim!==shoreDim27.value){
  shoreDim27.value=dim;
  beach.setShoreDim27?.(dim);
 }`]
]);
