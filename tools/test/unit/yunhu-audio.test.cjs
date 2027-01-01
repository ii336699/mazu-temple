// Exercise the town controls, LakeSound and LakeGames with a silent graph.
// No media is loaded and the tests require no browser or saved account.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../../public'));
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const town=read('index.html');
function range(start,end){
 const a=town.indexOf(start),b=town.indexOf(end,a);
 assert.ok(a>=0&&b>a,start);
 return town.slice(a,b);
}
const controls=[
 range('let ac=null, soundOn=','const bgm=$("#bgm")'),
 range('function audioOut(c)','function sfxBus(a)'),
 range('window.MZ_YH_AUDIO=','document.addEventListener("pointerdown"'),
 range('document.addEventListener("input",e=>{ const k=e.target&&e.target.dataset&&e.target.dataset.vol;', 'document.addEventListener("change"')
].join('\n');

function boot({on=true,embedded=true}={}){
 const store={'mz.vol':{m:35,s:75},'mz.sound':on},dom={},events={},media=[],notes=[],contexts=[];
 const $=k=>dom[k]??={style:{},setAttribute(){}};
 const hook=(name,fn)=>(events[name]??=[]).push(fn),fire=(name,e)=>(events[name]||[]).forEach(fn=>fn(e));
 class Param {
  value=1;
  setTargetAtTime(v){this.value=v} setValueAtTime(v){this.value=v}
  cancelScheduledValues(){} linearRampToValueAtTime(){} exponentialRampToValueAtTime(){}
 }
 class Node {
  gain=new Param(); Q=new Param(); frequency=new Param();
  connect(to){this.to=to;return to} start(){} stop(){}
 }
 class Context {
  sampleRate=4000;currentTime=0;state='running';destination=new Node();
  constructor(){contexts.push(this)}
  createGain(){return Object.assign(new Node(),{context:this})}
  createBiquadFilter(){return new Node()} createBufferSource(){return new Node()}
  createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
  createMediaElementSource(a){return a.source=new Node()}
  createOscillator(){const node=new Node();notes.push(node);return node}
  resume(){this.state='running'} suspend(){this.state='suspended'}
 }
 class Audio {
  currentTime=0;paused=true;plays=0;
  constructor(){media.push(this)}
  pause(){this.paused=true} play(){this.plays++;this.paused=false}
 }
 const noop=()=>{},document={hidden:false,addEventListener:hook};
 const c={Audio,AudioContext:Context,document,$,addEventListener:hook,removeEventListener:noop,
  setTimeout:noop,clearTimeout:noop,save:(k,v)=>store[k]=v,load:(k,v)=>store[k]??v,
  stopAllSound:noop,toast:noop,YUNHU_EMBED:embedded};
 c.window=c;
 vm.createContext(c);
 if(embedded)vm.runInContext('function ensureAudio(){return ac??=new AudioContext()}\n'+controls,c);
 for(const name of ['lakegames','lakesound'])vm.runInContext(read('three-maps/'+name+'.js'),c);
 const slider=(vol,value)=>fire('input',{target:{dataset:{vol},value}});
 const mute=()=>$('#muteBtn').onclick();
 return {sound:c.LakeSound,game:c.LakeGames,notes,media,contexts,fire,document,store,slider,mute};
}
test('town sliders adjust separate gains across transitions, preserving a ducked track',()=>{
 const {sound,game,media,notes,contexts,slider,store}=boot();
 sound.zone('cloudlake');
 const tr=media[0],fade=tr.source.to,bgm=fade.to;
 assert.equal(sound.out.gain.value,.75);assert.equal(bgm.gain.value,.35);
 assert.equal(bgm.to,sound.out.to);
 sound.duck(.4);const ducked=fade.gain.value;
 game.tone(440);assert.equal(notes.at(-1).to.to,sound.out);
 slider('s',20);assert.equal(sound.out.gain.value,.2);assert.equal(bgm.gain.value,.35);
 slider('m',55);assert.equal(bgm.gain.value,.55);assert.equal(fade.gain.value,ducked);
 assert.equal(tr.plays,1);assert.equal(store['mz.vol'].m,55);
 slider('s',0);assert.equal(game.ear(),null);assert.equal(tr.paused,false);
 slider('m',0);assert.equal(tr.paused,true);
 slider('s',25);assert.equal(game.ear(),sound.ctx);assert.equal(tr.paused,true);
 slider('m',100);sound.zone('taiye');
 assert.equal(media[1].source.to.to,bgm);
 assert.equal(contexts.length,1);
});
test('saved master mute, hidden page, return to town and next entry stay in sync',()=>{
 const {sound,game,media,fire,document,contexts,slider,mute,store}=boot({on:false});
 sound.zone('cloudlake');assert.equal(sound.on,false);assert.equal(media.length,0);
 assert.equal(game.ear(),null);assert.equal(contexts.length,0);
 mute();assert.equal(sound.on,true);assert.equal(media[0].paused,false);
 sound.toggle(false);assert.equal(sound.on,true,'legacy quest switch cannot override town');
 mute();slider('s',45);assert.equal(sound.out.gain.value,0);
 assert.equal(store['mz.sound'],false);assert.equal(media[0].paused,true);
 mute();assert.equal(sound.out.gain.value,.45);
 document.hidden=true;fire('visibilitychange');
 assert.equal(media[0].paused,true);assert.equal(sound.out.gain.value,0);
 assert.equal(sound.ctx.state,'running','town owns suspension');
 document.hidden=false;fire('visibilitychange');assert.equal(media[0].paused,false);
 sound.zone(null);assert.equal(media[0].paused,true);assert.equal(sound.out.gain.value,0);
 slider('m',60);mute();mute();assert.equal(media[0].paused,true);
 sound.zone('cloudlake');assert.equal(media[0].paused,false);
 assert.equal(media[0].source.to.to.gain.value,.6);
 assert.equal(sound.out.gain.value,.45);assert.equal(contexts.length,1);
});
test('standalone lake retains its own toggle',()=>{
 const {sound,media}=boot({embedded:false});
 sound.zone('cloudlake');sound.toggle(true);assert.equal(media[0].paused,false);
 sound.toggle(false);assert.equal(media[0].paused,true);assert.equal(sound.out.gain.value,0);
});
