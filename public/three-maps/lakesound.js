/* 雲湖的聲音：風和水當場合成；主委給的音樂放在 audio/（雲湖、畫閣 lake.mp3，四幅畫各一首：bian、taiye、qianli、zhulin）。 */
window.LakeSound=(()=>{
const town=window.YUNHU_EMBED&&window.MZ_YH_AUDIO;
let noise=null,ac,out,songs,wind,windF,water,on=town?.on??true,zone='',timer,parked=false;
const Z={cloudlake:[.5,.35,[293.7,329.6,370,440,493.9,587.3],5200],shuge:[.12,0,[220,261.6,293.7,329.6,392],7200],taiye:[.25,.7,[329.6,370,440,493.9,554.4],4800],qianli:[.6,.25,[261.6,293.7,349.2,392,440],6000],bian:[.3,.2,[392,440,523.3,587.3,659.3],3600],zhulin:[.85,.15,[246.9,293.7,329.6,370,440],6400]};
/* 主委的音樂：走到有歌的地方才下載，換地方時慢慢淡出淡入；同一首歌不會重頭放 */
/* 太液荷風＝主委的〈蓮池畔〉；千里江山圖＝綿長開闊的 suno_d_2_2；竹林雅聚＝輕、留白多的 suno_d_3_1（主委 12/29 01:34「你判斷哪首適合哪裡就放進去」） */const SONG={cloudlake:'lake',shuge:'lake',bian:'bian',taiye:'taiye',qianli:'qianli',zhulin:'zhulin'},VOL={lake:.34,bian:.40,taiye:.36,qianli:.36,zhulin:.34},trk={};let playing=null;
// Keep per-track ducking and fades independent of the two town sliders.
const audible=()=>on&&Z[zone]&&!document.hidden&&!parked;
let recital=null;
const wanted=()=>!recital&&audible()&&town?.music!==0?SONG[zone]||null:null;
function volumes(){
 const t=ac.currentTime;
 for(const [node,v] of [[out,town?.effects??1],[songs,town?.music??1]]){
  const target=audible()?v:0;
  if(!target){node.gain.cancelScheduledValues(t);node.gain.setValueAtTime(0,t)}
  else node.gain.setTargetAtTime(target,t,.022);
 }
}
// 舞曲和原本的配樂共用小鎮的音樂音量，休息或退場時不疊播。
function accompany(a){
 start();
 const g=ac?.createGain();
 if(g){
  g.gain.value=.70;
  ac.createMediaElementSource(a).connect(g).connect(songs);
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }
 const sync=()=>{a.muted=!audible()||town?.music===0;if(!g)a.volume=.7*(town?.music??1)};
 recital=sync;sync();music();
 return ()=>{a.pause();g?.disconnect();if(recital===sync){recital=null;music()}}
}
function syncTown(){
 if(!town)return;
 on=town.on;recital?.();
 if(!Z[zone])return;
 if(!ac){start();return}
 volumes();
 if(wanted()!==playing)music();
 market();
}
function ear(){
 if(!audible()||town?.effects===0)return null;
 start();
 if(ac?.state==='suspended')ac.resume();
 return ac;
}
function music(){if(!ac)return;const want=wanted();for(const k in trk)if(k!==want){const q=trk[k];q.g.gain.setTargetAtTime(0,ac.currentTime,.55);clearTimeout(q.off);if(want)q.off=setTimeout(()=>q.a.pause(),2200);else q.a.pause()}playing=want;if(!want)return;let q=trk[want];if(!q){const a=new Audio('/three-maps/audio/'+want+'.mp3?v=1');a.loop=true;a.preload='auto';const g=ac.createGain();g.gain.value=0;ac.createMediaElementSource(a).connect(g).connect(songs);q=trk[want]={a,g}}clearTimeout(q.off);const p=q.a.play();if(p)p.catch(()=>{});q.g.gain.setTargetAtTime(VOL[want]*dk,ac.currentTime,.9)}
/* 音樂先讓一下（只剩腳步和風），等一下再回來 */
let dk=1;function duck(v,s=2){dk=v;const q=playing&&trk[playing];if(q&&ac)q.g.gain.setTargetAtTime(VOL[playing]*v,ac.currentTime,s/3)}
/* 清明上河圖的市集（主委 12/26 19:40「嘲雜聲太吵，換成中國古代市集的音效」）：真人錄音，南加大老電影音效庫（CC0）：中國人在市集聊天。12/27 00:03 主委「用 market」，街景腳步馬蹄那條（stalls）拿掉了。
   tools/yunhu/market.py 剪好、去雜訊。音量比音樂小 10 分貝左右，當背景；以前是合成的，跟音樂一樣大聲。
   一直循環；旁邊人越多越大聲，橋下河邊就小聲；有人在說故事的時候讓一讓。離開就把聲音資料放掉，不佔手機記憶體 */
const FAIR={market:[44,.33]};let fair=null,fairT;
function market(){const want=ac&&on&&town?.effects!==0&&zone==='bian';if(!want){if(fair){const f=fair,t=ac.currentTime;fair=null;clearInterval(fairT);f.g.gain.setTargetAtTime(0,t,.4);setTimeout(()=>{f.s.forEach(s=>{try{s.stop()}catch{}});f.g.disconnect();f.s=[]},2200)}return}
 if(fair)return;const f=fair={g:ac.createGain(),s:[],v:0};f.g.gain.value=0;f.g.connect(out);
 for(const k in FAIR){const [len,vol]=FAIR[k];fetch('/three-maps/audio/'+k+'.mp3?v=2').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).then(b=>{if(fair!==f)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=.2;s.loopEnd=.2+len;g.gain.value=vol;s.connect(g).connect(f.g);s.start(0,.2+Math.random()*len);f.s.push(s)}).catch(e=>console.warn('市集聲音沒有載入',e&&e.message))}
 const busy=()=>{if(fair!==f)return clearInterval(fairT);const X=window.Lake&&Lake.ctx,l=X&&X.scene&&X.scene.userData.bian60;let n=0;if(l)for(const m of l.people){const d=Math.hypot(m.x-X.x,m.z-X.z);if(d<30)n+=1/(1+(d/7)**2)}f.n=n;f.v=(.30+.70*Math.min(1,n/27))*(Lake.state().viewing58?.45:1)*(document.body.classList.contains('lktalk')?.45:1);f.g.gain.setTargetAtTime(f.v,ac.currentTime,.7)};fairT=setInterval(busy,400);busy()}
/* 推進畫裡的風聲：由遠到近一陣，用同一份雜音 */
function whoosh(T=2,v=1){if(!ac||!on||!noise)return;const s=ac.createBufferSource(),n=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=noise;s.loop=true;n.type='bandpass';n.Q.value=.8;n.frequency.setValueAtTime(180,t);n.frequency.exponentialRampToValueAtTime(1500,t+T*.72);n.frequency.exponentialRampToValueAtTime(320,t+T*1.1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16*v,t+T*.70);g.gain.linearRampToValueAtTime(0,t+T*1.12);s.connect(n).connect(g).connect(out);s.start(t,Math.random()*2);s.stop(t+T*1.15)}
/* 風和水的大小，跟著玩家站的地方變 */
function level(w,h){const z=Z[zone];if(!ac||!z||!on)return;wind.gain.setTargetAtTime(z[0]*.10*w,ac.currentTime,.5);water.gain.setTargetAtTime(z[1]*.09*h,ac.currentTime,.6)}
function start(){
 if(ac||!on||document.hidden||parked||town&&!Z[zone])return;
 try{ac=town?town.context():new (window.AudioContext||webkitAudioContext)()}catch{return}
 if(!ac)return;
 const dest=town?town.output(ac):ac.destination;
 out=ac.createGain();songs=ac.createGain();
 out.gain.value=songs.gain.value=0;out.connect(dest);songs.connect(dest);
 const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=v*.97+(Math.random()*2-1)*.03;d[i]=v*5}for(let i=0;i<4000;i++){const k=i/4000;d[i]=d[i]*k+d[d.length-4000+i]*(1-k)}
 noise=b;const layer=(type,f,q)=>{const s=ac.createBufferSource(),n=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopEnd=4-4000/ac.sampleRate;n.type=type;n.frequency.value=f;n.Q.value=q;g.gain.value=0;s.connect(n).connect(g).connect(out);s.start(0,Math.random()*3);return [g,n]};[wind,windF]=layer('bandpass',420,.6);[water]=layer('lowpass',900,.3);
 const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=.07;lg.gain.value=170;l.connect(lg).connect(windF.frequency);l.start();set(zone,true);phrase()}
function pluck(f,at,v){const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),n=ac.createBiquadFilter(),t=ac.currentTime+at;o.type='triangle';o2.type='sine';o.frequency.setValueAtTime(f*1.006,t);o.frequency.exponentialRampToValueAtTime(f,t+.09);o2.frequency.value=f*2.003;n.type='lowpass';n.frequency.setValueAtTime(2600,t);n.frequency.exponentialRampToValueAtTime(500,t+1.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0004,t+3.4);o.connect(n);const h=ac.createGain();h.gain.value=.22;o2.connect(h).connect(n);n.connect(g).connect(out);o.start(t);o2.start(t);o.stop(t+3.6);o2.stop(t+3.6)}
let at=2;function phrase(){clearTimeout(timer);const z=Z[zone];if(ac&&on&&z&&!SONG[zone]&&!document.hidden){const n=1+Math.floor(Math.random()*4);let t=.05;for(let i=0;i<n;i++){at=Math.max(0,Math.min(z[2].length-1,at+Math.floor(Math.random()*5)-2));pluck(z[2][at]/(Math.random()<.25?2:1),t,.055+Math.random()*.035);t+=.42+Math.random()*.7}}timer=setTimeout(phrase,(z?z[3]:6000)*(.7+Math.random()*.9))}
function set(id,force){if(id===zone&&!force)return;if(id!==zone)dk=1;zone=id;recital?.();if(!ac){if(town&&Z[id])start();return}const z=Z[id],t=ac.currentTime;volumes();if(z){wind.gain.setTargetAtTime(z[0]*.10,t,1.2);water.gain.setTargetAtTime(z[1]*.09,t,1.2)}music();market()}
addEventListener('pointerdown',()=>{if(town&&!Z[zone])return;start();if(ac&&ac.state==='suspended'&&on)ac.resume();if(playing&&trk[playing]?.a.paused&&on)music()},{passive:true});
document.addEventListener('visibilitychange',()=>{
 set(zone,true);
 if(ac&&!town){if(document.hidden)ac.suspend();else if(on)ac.resume()}
});
addEventListener('pagehide',()=>{parked=true;set(zone,true)});
addEventListener('pageshow',()=>{parked=false;set(zone,true)});
/* 片尾《相伴》的音樂（主委 12/28 21:23「直接開始 不用玩家按 並確保一定要有音樂」）。
   手機要有人碰過螢幕，才准一個播放器出聲。所以玩遊戲的時候第一次碰螢幕，就先讓這個播放器播一小段沒有聲音的東西；之後片尾自己開始，它就出得了聲。
   還是不行的話，backup() 改用遊戲本來就在響的那套聲音來放同一首歌 */
const film=(()=>{let el=null,here=false,ok=false,trying=false,want=false,buf=null;const URL_='/three-maps/film/xiangban/song.mp3?v=1',hush=()=>{const n=2205,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');b.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,22050,true);b.setUint32(28,44100,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,n*2,true);return URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'}))};
 /* 整首先抓下來再給播放器：iPhone 對一段一段抓的聲音很挑，抓下來的一定放得出來，也可以跳段 */const load=()=>{if(el.dataset.song)return;el.dataset.song=1;el.preload='auto';fetch(URL_).then(r=>{if(!r.ok)throw Error(r.status);return r.blob()}).then(b=>URL.createObjectURL(b.type.includes('audio')?b:new Blob([b],{type:'audio/mpeg'}))).catch(()=>URL_).then(u=>{el.src=u;el.load();here=true})},tap=()=>{if(ok||trying)return;el=el||new Audio();if(!el.dataset.song&&!el.src)el.src=hush();trying=true;let p;try{p=el.play()}catch{}Promise.resolve(p).then(()=>{ok=true;if(!window.YunhuFilm)el.pause();if(el.dataset.song&&!window.YunhuFilm)el.currentTime=0;for(const k of EV)removeEventListener(k,tap,true);if(want)load()}).catch(()=>{}).finally(()=>trying=false)},EV=['pointerup','touchend','click','keydown'];for(const k of EV)addEventListener(k,tap,{capture:true,passive:true});
 /* 跟播放器同一套用法，聲音走遊戲的 AudioContext */const backup=async()=>{start();const c=ac||new (window.AudioContext||webkitAudioContext)();if(c.state!=='running')await Promise.race([c.resume(),new Promise(r=>setTimeout(r,600))]);if(c.state!=='running')throw Error('聲音還沒開');buf=buf||await fetch(URL_).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((y,n)=>c.decodeAudioData(b,y,n)));const g=c.createGain();g.connect(c.destination);let s=null,at=0,t0=0;const cut=()=>{if(s){try{s.stop()}catch{}s.disconnect();s=null}};return {readyState:4,seeking:false,error:null,get paused(){return !s},get currentTime(){return s?Math.min(buf.duration,at+c.currentTime-t0):at},set currentTime(v){const on=!!s;cut();at=v;if(on)this.play()},get muted(){return g.gain.value<.01},set muted(v){g.gain.value=v?0:.96},volume:1,play(){cut();s=c.createBufferSource();s.buffer=buf;s.connect(g);t0=c.currentTime;s.start(0,at);return Promise.resolve()},pause(){at=this.currentTime;cut()},addEventListener(){}}};
 return {get el(){return el},/* 歌真的下載好、可以放了 */get ready(){return here&&el.readyState>=3},get ok(){return ok},prep(){want=true;if(!el)el=new Audio();if(!trying)load()},backup}})();
return {film,accompany,zone:set,duck,level,whoosh,ear,syncTown,get ctx(){return ac},get out(){return out},get fair(){return fair&&{v:+fair.v.toFixed(2),n:+(fair.n||0).toFixed(1),playing:fair.s.length}},get on(){return on},toggle(v){if(town)return;on=v;if(v){start();ac?.resume()}if(ac)set(zone,true)},get state(){return ac?[ac.state,+out.gain.value.toFixed(2),zone]:null},get song(){const q=playing&&trk[playing];return q?{name:playing,t:+q.a.currentTime.toFixed(1),vol:+q.g.gain.value.toFixed(2),paused:q.a.paused}:null}}})();
