/* 梅蘭竹菊・竹林踏歌。以正在播放的舞曲為時鐘，掉幀、緩衝都不會讓箭頭越跑越遠。 */
(()=>{
'use strict';
function flowerChart(){
 // 取原曲各小節實測起拍。第一小節聽前奏，之後只在第一、三拍點一下。
 const bars=[
  0.45,2.29,4.136,5.976,7.817,9.657,11.5,13.33,
  15.18,17.01,18.84,20.68,22.51,24.34,26.17,28.01,
  29.84,31.68,33.5,35.33,37.17,39.0,40.83,42.66,
  44.49,46.32,48.15,49.98,51.81,53.64,55.47,57.29,
  59.13,60.95,62.78,64.6,66.43,68.26,70.09,71.92,
  73.74,75.57,77.39,79.22,81.05,82.88,84.7,86.52
 ];
 // 每次最多換到隔壁一軌，兩拍之間有時間讓手指移動。
 const walk=[0,1,2,3,3,2,1,0,1,1,2,2,3,2,1,0];
 const notes=[],start=bars[0],beat=(bars[bars.length-1]-start)/(4*(bars.length-1));
 for(let j=1;j<bars.length-1;j++){
  for(const t of [bars[j],(bars[j]+bars[j+1])/2]){
   notes.push({t,i:walk[notes.length%walk.length]})
  }
 }
 // 角色每拍跳舞，金線每兩拍亮起。收尾讓舞步自然延續到音樂結束。
 const position=t=>{
  let j=0;
  while(j+2<bars.length&&bars[j+1]<=t)j++;
  return 4*(j+(t-bars[j])/(bars[j+1]-bars[j]))
 };
 return {beat,notes,position}
}

const colors=['#ff95ac','#d3aeff','#69edbe','#ffda68'];
const letters=['D','F','J','K'],arrows=['ArrowLeft','ArrowDown','ArrowUp','ArrowRight'];
const bounds=[0,16.90,31.55,42.55,55.36,66.32,75.46,89];
const lead=1.78,grace=.32,perfect=.14;
const pct=(n,d)=>d?Math.floor(n*1000/d)/10:0;
const laneFor=k=>arrows.includes(k)?arrows.indexOf(k):/^[1-4]$/.test(k)?+k-1:letters.indexOf(k.toUpperCase());
function game(c,G,dance,ring){
 const {beat,position,notes}=flowerChart(),goal=Math.ceil(notes.length*4/5);
 const parts=bounds.slice(1).map((end,j)=>({best:0,seq:notes.filter(n=>n.t>=bounds[j]&&n.t<end)}));
 const stage=c.el,el=(tag,cls,parent,text)=>{
  const d=document.createElement(tag);d.className=cls;
  if(tag==='button')d.type='button';
  if(text!==undefined)d.textContent=text;
  parent.append(d);return d
 };
 const a=new Audio('/three-maps/audio/flower-dance.mp3?v=1');
 a.preload='auto';a.playsInline=true;
 let mode='intro',seq=notes,part=-1,last=0,cursor=0,coming=0,combo=0,bestChain=0,hits=0,base=0;
 let freeAudio=null,closed=false,focus=-1,lastHit=-5,waitPlay=0,pausedAt=0;
 const active=new Map(),down=new Map();
 stage.classList.add('sisterSong');
 const hud=el('div','beatHud',stage),meter=el('div','beatMeter',hud);
 const score=el('strong','',meter,'0%'),target=el('span','',meter,'目標 80%');
 const gauge=el('div','beatGauge',hud),fill=el('i','',gauge);
 const chain=el('strong','beatChain',hud,'0 連擊');
 const board=el('div','singers',stage),line=el('div','beatLine',board);
 const makeArrow=(p,k)=>el('i','beatArrow n'+k,p);
 const lanes=letters.map((l,i)=>{
  const b=el('button','beatLane',board);b.style.setProperty('--tone',colors[i]);
  b.setAttribute('aria-label',['梅，左','蘭，下','竹，上','菊，右'][i]);
  b.setAttribute('aria-keyshortcuts',arrows[i]+' '+l+' '+(i+1));
  const well=el('span','beatWell',b),pad=el('span','beatPad',b);
  makeArrow(pad,i);el('span','beatKey',b,l+'  '+'梅蘭竹菊'[i]);
  b.onpointerdown=e=>{
   e.preventDefault();e.stopPropagation();if(e.button>0)return;
   try{b.setPointerCapture(e.pointerId)}catch{}
   press(i,'p'+e.pointerId)
  };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{e.stopPropagation();release('p'+e.pointerId)};
  b.oncontextmenu=e=>e.preventDefault();
  return {b,well,pad}
 });
 const judge=el('div','beatJudge',board);
 const panel=el('div','beatPanel',stage),tag=el('span','beatTag',panel);
 const title=el('strong','',panel),words=el('div','beatWords',panel),go=el('button','beatGo',panel);
 const pause=el('button','beatPause',stage,'Ⅱ');pause.setAttribute('aria-label','暫停');
 function show(which,sub,head,info,button){
  mode=which;panel.hidden=false;pause.hidden=true;board.hidden=true;hud.hidden=true;
  tag.textContent=sub;title.textContent=head;words.textContent=info;go.textContent=button||'';go.hidden=!button
 }
 show('intro','梅 蘭 竹 菊　◆　四君子','竹林踏歌','跟著鼓聲，每兩拍點一下。\n箭頭碰到金線，點發亮的那一格。\n方向鍵或 D F J K　・　達成 80% 過關','開 始 演 奏');
 const update=()=>{
  const count=base+hits;
  score.textContent=pct(count,notes.length)+'%';
  meter.classList.toggle('reached',count>=goal);
  target.textContent=count>=goal?'達標！':'目標 80%';
  fill.style.transform='scaleX('+(count/notes.length)+')';
  chain.textContent=combo+' 連擊'
 };
 const feedback=(s,kind)=>{
  judge.textContent=s;judge.className='beatJudge '+kind;
  judge.animate?.([{transform:'translate(-50%,3px) scale(.78)',opacity:0},{transform:'translate(-50%,-4px) scale(1.1)',opacity:1,offset:.22},{transform:'translate(-50%, -12px)',opacity:0}],{duration:560,fill:'forwards'})
 };
 function burst(i,full){
  const lane=lanes[i],flash=el('span','beatBurst',lane.pad);
  for(let j=0;j<(full?9:5);j++){
   const petal=el('i','',flash);
   petal.style.setProperty('--spin',(j*137.5)+'deg');
   petal.style.setProperty('--reach',(j%2?1.36:.91)+'em')
  }
  flash.onanimationend=e=>{if(e.target===flash)flash.remove()};
  ring(i,colors[i]);G.buzz(full?12:6)
 }
 function remove(n){const row=active.get(n);if(row){row.icon.remove();active.delete(n)}}
 function resetInput(){
  down.clear();
  for(const {b} of lanes)b.classList.remove('pressed','onBeat')
 }
 function clear(){
  for(const n of active.keys())remove(n);
  resetInput();judge.textContent=''
 }
 function consume(ok,msg){
  const n=seq[cursor++];n.hit=ok;remove(n);
  lanes[n.i].b.classList.remove('onBeat');
  if(ok){
   hits++;combo++;bestChain=Math.max(bestChain,combo);
   const full=msg==='完美！';
   focus=n.i;lastHit=a.currentTime;burst(n.i,full);feedback(msg,full?'gold':'nice')
  }else{combo=0;feedback(msg,'lost')}
  update()
 }
 function advance(t){
  while(cursor<seq.length&&seq[cursor].t+grace<t)consume(false,'漏拍')
 }
 function press(i,id){
  if(mode!=='play'||closed||!c.ready||down.has(id)||document.hidden||a.paused||a.seeking)return;
  const t=a.currentTime;advance(t);
  down.set(id,i);lanes[i].b.classList.add('pressed');
  if(cursor>=seq.length)return;
  const n=seq[cursor],dt=t-n.t;
  if(dt< -grace){if(dt>-.50)feedback('太早了','lost');return}
  if(n.i!==i){consume(false,'方向錯了');return}
  const msg=Math.abs(dt)<=perfect?'完美！':'跟上了！';
  consume(true,msg)
 }
 function release(id){
  if(!down.has(id))return;
  const i=down.get(id);down.delete(id);
  if(![...down.values()].includes(i))lanes[i].b.classList.remove('pressed');
 }
 function playFrom(t){
  if(closed||!c.ready||document.hidden)return;
  if(!freeAudio)freeAudio=window.LakeSound?.accompany(a)||(()=>{});
  const ctx=window.LakeSound?.ctx;
  if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
  const token=++waitPlay;
  show('loading','竹 林 踏 歌','等一下拍子…','正在載入舞曲');
  if(a.error)a.load();
  const failed=()=>{
   if(closed||token!==waitPlay||mode!=='loading')return;
   a.pause();show('error','竹 林 踏 歌','舞曲尚未就緒','點一下再試，已完成的段落會保留。','重新載入')
  };
  pausedAt=t;
  try{
   a.currentTime=t;
   a.play().then(()=>{
    if(closed||token!==waitPlay)return;
    mode='play';panel.hidden=true;board.hidden=hud.hidden=pause.hidden=false;
    render(t)
   },failed)
  }catch{failed()}
 }
 function begin(j){
  part=j;seq=j<0?notes:parts[j].seq;
  clear();cursor=coming=combo=hits=0;lastHit=-5;
  base=parts.reduce((s,q,k)=>s+(j>=0&&k!==j?q.best:0),0);
  last=j<0?88:Math.min(88,seq[seq.length-1].t+.56);
  update();playFrom(j<0?0:Math.max(0,seq[0].t-lead-.36))
 }
 function rest(){
  if(closed||!['play','loading'].includes(mode))return;
  ++waitPlay;
  const n=seq[cursor];
  // 從暫停處前方預演一小段，不重複計分。
  if(mode==='play')pausedAt=Math.max(0,Math.min(a.currentTime,n?.t??88)-1.45);
  a.pause();clear();coming=cursor;lastHit=-5;
  show('paused','竹 林 踏 歌','歇一拍','保留目前成績，從上一小節接回來。','繼 續')
 }
 function finish(){
  if(mode!=='play')return;
  a.pause();clear();
  if(part<0){
   let k=0;
   for(const q of parts){q.best=q.seq.reduce((s,n)=>s+Number(n.hit),0);k+=q.best}
   hits=k
  }else parts[part].best=Math.max(parts[part].best,hits);
  const total=parts.reduce((s,q)=>s+q.best,0),pass=total>=goal;
  const stats='命中 '+total+' / '+notes.length+'　最高 '+bestChain+' 連擊';
  if(pass){
   G.good();show('won','四 君 子　◆　合 奏 成 功','達成率 '+pct(total,notes.length)+'%',stats+'\n'+(total===notes.length?'一拍都沒漏！':'四姊妹終於唱在一起了！'),'回到竹林')
  }else{
   G.bad();
   const next=parts.reduce((p,q,k)=>q.best/q.seq.length<parts[p].best/parts[p].seq.length?k:p,0);
   part=next;
   show('retry','還 差 '+(goal-total)+' 拍　◆　目 標 80%','達成率 '+pct(total,notes.length)+'%',stats+'\n只補唱第 '+(next+1)+' 段，保留每段最高成績。','補唱第 '+(next+1)+' 段')
  }
 }
 function render(t){
  advance(t);
  coming=Math.max(cursor,coming);
  while(coming<seq.length&&seq[coming].t<=t+lead){
   const n=seq[coming++],icon=el('span','beatNote',lanes[n.i].well);
   makeArrow(icon,n.i);active.set(n,{icon})
  }
  for(const [n,{icon}] of active){
   const gap=n.t-t;
   icon.style.bottom=100*Math.max(0,gap)/lead+'%';
   icon.style.opacity=String(Math.min(1,(lead-gap)*7))
  }
  const next=seq[cursor];
  lanes.forEach(({b},i)=>b.classList.toggle('onBeat',i===next?.i&&next.t-t<=grace));
  const pulse=Math.max(0,1-(t-lastHit)*3.9);
  const pos=position(t);
  line.style.opacity=String(.63+.37*Math.pow(Math.cos(pos*Math.PI/2),6));
  dance.frame(pos,t>84.65?4:pulse>0?focus:seq[cursor]?.i??-1,pulse);
  if(part>=0&&t>=last)finish()
 }
 function action(){
  if(closed||!c.ready)return;
  if(mode==='intro')begin(-1);
  else if(mode==='paused'||mode==='error')playFrom(pausedAt);
  else if(mode==='retry')begin(part);
  else if(mode==='won'){mode='done';c.finish(true)}
 }
 function key(e){
  if(closed||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,textarea,select,[contenteditable=true]'))return;
  const i=laneFor(e.key),id='k'+(e.code||e.key.toUpperCase());
  if(i<0&&!['Enter',' ','Escape'].includes(e.key))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==='keyup'){release(id);return}
  if(e.repeat)return;
  if(i>=0)press(i,id);
  else if(e.key==='Escape'||(mode==='play'&&e.key===' '))rest();
  else action()
 }
 const hidden=()=>{if(document.hidden)rest()};
 pause.onclick=rest;go.onclick=action;
 window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);
 window.addEventListener('blur',rest);document.addEventListener('visibilitychange',hidden);
 a.onended=()=>{if(mode==='play'){if(a.currentTime<87){rest();return}advance(89);finish()}};
 a.onerror=()=>{if(mode==='play')rest()};
 c.tick=()=>{
  if(closed)return;
  if(!c.ready||document.hidden){rest();return}
  if(mode==='play'){
   if(a.paused&&!a.ended){rest();return}
   if(!a.seeking)render(a.currentTime)
  }else if(mode==='won')dance.frame((performance.now()/1000)/beat,4,.6)
 };
 return {
  auto(){if(window.LakeQuick&&!closed)c.finish(true)},
  close(){
   closed=true;waitPlay++;clear();c.tick=null;
   window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true);
   window.removeEventListener('blur',rest);document.removeEventListener('visibilitychange',hidden);
   a.onerror=a.onended=null;a.pause();freeAudio?.();a.removeAttribute('src');a.load()
  }
 }
}
window.LakeBeat=game;
})();
