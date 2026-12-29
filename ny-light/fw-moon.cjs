'use strict';
function once(h,a,b){
  if(h.split(a).length!==2) throw Error('moon source anchor mismatch '+a);
  return h.replace(a,()=>b);
}
module.exports=h=>once(h,'f==="moon.js"?"?v=35.9.73"','f==="moon.js"?"?v=35.9.73-ny27"');
module.exports.moon=h=>{
  const edit=(a,b)=>{h=once(h,a,b)};
  edit(' const haze31={value:1};',` const haze31={value:1};
 // 望月丘陵有獨立的天空和鏡湖。兩者共用這個亮度，取值不改動劇情的日夜、鏡像或月亮大小。
 const nyNight27={get value(){return root.NYLight27?.M||0}};`);
  edit('moonSkyClock:skyClock,day,mirror,moonLens48}', 'moonSkyClock:skyClock,day,mirror,moonLens48,nyNight27}');
  edit('uniform float moonSkyClock,day,mirror,moonLens48;', 'uniform float moonSkyClock,day,mirror,moonLens48,nyNight27;');
  edit('  // Angular disc and maria',`  // Keep a few cold pinpoints against a dark indigo sky, before drawing the moon.
  c=mix(c,vec3(.004,.006,.019)+c*vec3(.093,.114,.154)+(stars+sp)*vec3(.18,.21,.27),nyNight27);
  // Angular disc and maria`);
  const glow='vec3(.36,.27,.32)*exp(-4.3*max(0.,D-.97))+.11*vec3(.83,.67,1.)*exp(-1.7*max(0.,D-1.))';
  edit('c+='+glow+';', 'c+=('+glow+')*(1.-.934*nyNight27);');
  edit('    c=mix(c,pearl,1.-smoothstep(.989,1.005,D));',`    pearl=mix(pearl,mix(vec3(.242,.283,.386),vec3(.118,.15,.251),shade)+.058*pow(D,5.),nyNight27);
    c=mix(c,pearl,1.-smoothstep(.989,1.005,D));`);
  edit('c=mix(c,daylight+.12*nearMoon,day);','c=mix(c,daylight+.12*nearMoon,day*(1.-nyNight27));');
  edit('fade:{value:.64}', 'fade:{get value(){return .64*(1-.9*nyNight27.value)}}');
  edit('obj(rimG,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{haze31}', 'obj(rimG,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{haze31,nyNight27}');
  edit('fragmentShader:`varying vec3 c,pos;void main(){','fragmentShader:`uniform float nyNight27;varying vec3 c,pos;void main(){');
  edit('gl_FragColor=vec4(c*(1.+(.084*t+.14*grain)*falloff),1.);', 'gl_FragColor=vec4(c*(1.+(.084*t+.14*grain)*falloff)*(1.-.83*nyNight27),1.);');
  return h;
};
