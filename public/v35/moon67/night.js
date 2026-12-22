// The same effects bus and volume as the town. A single, sparse, cross-panned cricket bed.
window.moonNight49=function({R,MQ,sound48}){
 const clamp=v=>Math.max(-1,Math.min(1,v));
 function channel(gain,pan=0){
  if(!R.k||document.hidden)return;
  const s=sound48();if(!s||!s.v)return;
  const {ac:a,out}=s,b=a.createGain(),t=a.currentTime;
  b.gain.value=s.v*gain;
  const stereo=a.createStereoPanner?.();
  if(stereo){stereo.pan.value=clamp(pan);b.connect(stereo);stereo.connect(out)}else b.connect(out);
  return {a,b,t};
 }
 function note(ch,start,hz,amp,dur,rise=.004,tail=hz,peak=hz){
  const {a,t,b}=ch,o=a.createOscillator(),v=a.createGain(),at=t+start;
  o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(peak,at+dur*.28);o.frequency.exponentialRampToValueAtTime(tail,at+dur);
  v.gain.setValueAtTime(.00001,at);v.gain.linearRampToValueAtTime(amp,at+rise);
  if(dur>.42)v.gain.exponentialRampToValueAtTime(amp*.031,at+dur*.60);
  v.gain.exponentialRampToValueAtTime(.00001,at+dur);
  o.connect(v);v.connect(b);o.start(at);o.stop(at+dur+.02);
 }
 let last=-1e5;
 MQ.hoot49=()=>{
  if(performance.now()-last<1200)return;
  const c=channel(.19);if(!c)return;
  last=performance.now();
  for(const [s,h,d] of [[0,452,.42],[.49,379,.67]]){
   for(const [r,g] of [[1,1],[2,.108],[3,.024]]){
    const {a,b,t}=c,u=t+s,o=a.createOscillator(),v=a.createGain();
    o.frequency.setValueAtTime(.83*h*r,u);o.frequency.exponentialRampToValueAtTime(h*r,u+.078);
    o.frequency.linearRampToValueAtTime(.978*h*r,u+d*.59);o.frequency.exponentialRampToValueAtTime(.78*h*r,u+d);
    v.gain.setValueAtTime(0,u);v.gain.linearRampToValueAtTime(g,u+.064);v.gain.linearRampToValueAtTime(g*.82,u+.57*d);v.gain.exponentialRampToValueAtTime(.0001,u+d);
    o.connect(v);v.connect(b);o.start(u);o.stop(u+d+.02);
   }
  }
 };
 function glass(hz,g,pan){
  const c=channel(g*.83,pan);if(!c)return;
  // Struck glass shell modes, a shorter second touch and audible slow beats.
  for(const [r,v,d] of [[1,.74,2.51],[1.0037,.48,2.14],[2.606,.34,1.71],[4.548,.186,.72],[6.35,.065,.17]]){
   note(c,0,r*hz,v,d,.0019);if(r<3)note(c,.063,r*hz*1.0009,v*.23,d*.86);
  }
  // Small second strike of the clapper against the opposite glass wall.
  note(c,.108,1.016*hz,.185,.92,.002,hz*1.012);
  note(c,.109,2.64*hz,.095,.41);
  note(c,0,5340,.117,.049,.001,2630);
 }
 function toll(index){
  const c=channel(.176);if(!c)return;
  const {a,t,b}=c;
  // Valley returns, progressively darker. The next strike does not cut the preceding tail.
  const echo=a.createDelay(1),filter=a.createBiquadFilter(),send=a.createGain();
  echo.delayTime.value=.296;filter.frequency.value=1230;send.gain.value=.33;
  b.connect(echo);echo.connect(filter);filter.connect(send);send.connect(b);
  send.gain.setValueAtTime(.33,t+4.1);send.gain.linearRampToValueAtTime(0,t+5.9);
  setTimeout(()=>{send.disconnect();echo.disconnect();b.disconnect()},7400);
  const k=1+.008*index;
  for(const [f,g,d] of [[109,.85,6],[110.3,.41,5.6],[219,1,5.8],[221.2,.42,4.75],[263,.46,4.5],[327,.33,3.8],[439,.38,3.6],[593,.35,3.5],[925,.255,2.65],[1245,.18,1.8],[1871,.086,.73]])note(c,0,f,g*k,d,.005);
  note(c,0,400,.41,.14,.004,67,118);
  for(const [lag,gain] of [[.178,.17],[.436,.094]]){
    note(c,lag,220.4,gain,3.8,.044);
    note(c,lag,441.2,gain*.64,2.7,.059);
  }
 }
 let next=0;
 function insects(t){
  if(t<next)return;
  next=t+.82+Math.random()*2.36;
  if(window.moonBusy29||R.film33||R.zone.story.day.value>.5||document.hidden)return;
  const c=channel(.012,Math.random()*1.7-.85);if(!c)return;
  const hz=3670+Math.random()*1030;
  for(let i=0,n=2+Math.floor(Math.random()*4);i<n;i++)
   for(let j=0;j<4;j++)note(c,i*.225+j*.034,hz,.64-.08*j,.046,.009,hz*.956,hz*1.026);
 }
 return {glass,toll,insects};
};
