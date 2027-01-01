/* 雲湖 · 如影隨行  /  片尾控制及對白 */
(() => {
'use strict'
const $=id=>document.getElementById(id),root=$('theatre'),screen=$('film'),M=$('menu'),E=window.ending
/* 在雲湖裡面播：用遊戲已經開好聲音的播放器（lakesound.js 的 film），自己這個就不用了 */
let G=null;try{G=parent!==window&&parent.YunhuFilm||null}catch{}
let A=G?.song||$('song'),blocked=false
if(G?.song){$('song').removeAttribute('src');$('song').load()}
const END=147
const parts=[
 [0,'壹','爺爺，我回來了！'],[16,'貳','小盞大俠打擂臺'],[37.35,'參','牽手逛老街'],
 [47.17,'肆','大俠開飯啦！'],[58.7,'伍','比屋頂還高'],[71,'陸','望月丘陵'],
 [82.53,'柒','換我當你的影子'],[99,'捌','雪橇快跑'],[109,'玖','爺爺？'],[124.05,'拾','如影隨行']
]
const chapter=parts[Number(new URLSearchParams(location.search).get('chapter'))-1]
const entry=chapter?.[0]||0
if(entry){
 document.querySelector('.opening small').textContent=chapter[1]+'　'+chapter[2]
 document.querySelector('#play span').textContent='播放選段'
}
const script=[
 [1.32,3.88,'小盞','爺爺！爺爺！我回來了！'],
 [4.15,6.04,'爺爺','哎唷，先喘口氣。'],
 [6.21,9.59,'小盞','我去天后小鎮，跟三個人打了一架！'],
 [9.84,12.18,'爺爺','三個？那你打贏了嗎？'],
 [12.49,15.63,'小盞','你等一下，我演給你看！'],
 [16.62,18.92,'小盞','天后宮好大、好大喔！'],
 [19,21.5,'小盞','我爬高一點想看清楚，結果……'],
 [21.58,24.62,'狐狸人','上了擂臺就得比！先敲到鑼的贏！'],
 [24.74,26.7,'小盞','在下，雲湖小盞大俠！'],
 [26.82,28.91,'小盞','狐狸人接了我一劍！'],
 [29.02,30.94,'小盞','烏鴉人飛過我頭頂！'],
 [31.04,32.27,'呱呱人','呱——！'],
 [32.39,33.49,'小盞','呱呱人一撞……'],
 [33.56,35.59,'小盞','我屁股先敲到鑼！我贏啦！'],
 [35.69,37.29,'三個人','鐵屁股大俠！'],
 [37.53,39.94,'小盞','蝴蝶姊姊帶我逛老街。'],
 [40,42.61,'小盞','還有一個看起來很有錢的姐姐。'],
 [42.72,45.02,'小盞','兩個皇后，一人牽我一隻手！'],
 [45.08,47.12,'兩個皇后','大俠，你肚子也在敲鑼耶！'],
 [47.32,50.32,'小盞','看起來更有錢的姊姊，買地瓜球給我！'],
 [50.46,53.42,'小盞','頭上有水晶球的人，請我吃七層冰淇淋！'],
 [53.54,56.54,'小盞','頭上有星星的姊姊，請我喝珍珠奶茶！'],
 [56.64,58.64,'小盞','我才咬一口……冰到頭了！'],
 [58.99,61.24,'小盞','老街走到底，就是媽祖娘娘！'],
 [61.47,64.73,'小盞','神像好高，我抬頭看，差點又摔一跤。'],
 [65.25,68.14,'小盞','我爬上天后山，回頭一看……'],
 [68.35,70.72,'小盞','還看得到祂的帽子！'],
 [71.24,73.42,'小盞','翻過山，就是望月丘陵。'],
 [73.52,76.23,'小盞','月亮底下，有一頭小白鹿耶！'],
 [76.31,78.29,'小盞','牠輕輕叫了一聲……'],
 [78.35,82.36,'小盞','一隻白狐狸就跑來，帶我去玩啦！'],
 [82.82,85.05,'小盞','小影！原來你在這裡！'],
 [85.12,87.53,'小影','哇！你的影子畫回來啦！'],
 [87.61,90.21,'小盞','對呀！今天換我當你的影子！'],
 [90.28,91.54,'小影','那……我跳！'],
 [91.73,93.56,'小影','換我當你的！'],
 [94.11,96.29,'小盞','欸，跌倒不用學啦！'],
 [96.58,98.81,'小影','影子就是要跟你一模一樣啊。'],
 [99.13,101.27,'小盞','糟了，爺爺快睡了！'],
 [101.6,104.35,'小盞','我趕快跳上雪橇，咻——'],
 [104.62,108.45,'小盞','跑快點！我要趕在爺爺睡前講給他聽！'],
 [109.36,111.39,'小盞','演完了！厲不厲害？'],
 [112.39,113.9,'小盞','……爺爺？'],
 [115.92,118.54,'小盞','真拿爺爺沒辦法……'],
 [119.18,122.06,'小盞','明天我再表演一次給你看喔。'],
 [124.55,127.24,'小盞','爺爺，我看他們都在一起拍照……'],
 [127.36,129.72,'小盞','我們可不可以也拍一張？']
]



const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let ready=false,waiting=false,autostart=false,paused=true,state=0,t=0,clock=0,start=0,silent=false,show=true,quietTimer=0,requested=0,dragging=false,resumeAfter=false,menuResume=false,part=-1,drawn=-1,painted=-1,nextTitle=0
const opts=window.matchMedia('(prefers-reduced-motion: reduce)')
try{A.volume=.96}catch{}
const top=()=>{clearTimeout(quietTimer);root.classList.remove('quiet');if((!paused||state===2)&&!dragging&&!M.open)quietTimer=setTimeout(()=>root.classList.add('quiet'),state===2?4100:2300)}
function issue(msg){$('load').hidden=false;$('load').textContent=msg}
function label(b,x){b.title=x;b.setAttribute('aria-label',x)}
function draw(){
 let n=parts.findLastIndex?parts.findLastIndex(q=>q[0]<=t):parts.filter(q=>q[0]<=t).length-1
 if(part!==n){part=n;$('section').textContent=parts[n][1]+'　'+parts[n][2]}
 $('time').textContent=time(t);$('seek').value=t;$('seekfield').style.setProperty('--pos',(100*t/END)+'%')
 $('seek').setAttribute('aria-valuetext',time(t)+' / 2:27')
 const cue=show&&script.find(r=>r[0]<=t&&r[1]>t)
 if(cue){$('say').textContent=cue[3];$('name').textContent=cue[2];$('lines').style.opacity=Math.max(0,Math.min(1,(t-cue[0])*6,(cue[1]-t)*7))}
 else{$('lines').style.opacity=0;$('say').textContent='';$('name').textContent=''}
 const verse=show&&t>=141.3?(t>=141.95?'second':'first'):''
 if($('verse').className!==verse)$('verse').className=verse
 const nShot=E.stepAt(t)
 if(nShot!==painted){root.classList.toggle('high',E.high(nShot));let file=E.keyAt(nShot)
 $('wash').style.backgroundImage='url("'+E.art[file].src+'")';painted=nShot}
 E.render(t);drawn=t
}
function sound(){window.foley?.step(t,!paused&&!dragging&&!waiting,!silent)}
function stop(){
 paused=true;A.pause();root.classList.add('stopped');label($('toggle'),'繼續播放');top();sound()
}
function playAudio(){
 if(!silent)window.foley?.wake()
 if(A.readyState>0)try{A.currentTime=t}catch(_){}
 A.muted=silent
 const p=A.play();if(p)p.catch(async e=>{
  if(e.name==='AbortError'||silent||paused)return
  if(await swap())return
  if(!paused){blocked=true;silent=true;root.classList.add('muted');label($('volume'),'開啟聲音');top()}
 })
}
/* 播放器出不了聲，換成遊戲的那套聲音放同一首歌 */
async function swap(){
 if(!G?.backup||G.used)return false
 G.used=true
 try{const b=await G.backup();try{A.pause()}catch{}A=G.song=b;if(!paused&&!silent)playAudio();return true}catch{return false}
}
/* 真的被手機擋住：碰一下畫面任何地方就有聲音 */
root.addEventListener('pointerup',()=>{if(!blocked)return;blocked=false;silent=false;root.classList.remove('muted');label($('volume'),'靜音');window.foley?.wake();if(!paused)playAudio()},true)
/* 開始一秒半，歌還沒在走，就再試一次、再不行就換 */
setInterval(()=>{if(state!==1||paused||silent||dragging||t-start<1.5||document.hidden)return;if(A.paused&&t<END-4)playAudio();else if(A.readyState<2&&t-start>4)swap()},1500)
function run(from=t){
 t=Math.max(0,Math.min(END,from));requested=t
 if(!ready){A.muted=silent;A.play().then(()=>{if(!ready){A.pause();A.currentTime=0}}).catch(()=>{});waiting=true;autostart=true;issue('正在鋪紙研墨…');window.foley?.wake();return}
 waiting=false;state=1;root.classList.remove('intro','done','stopped');$('poster').hidden=true
 document.getElementById('poster').style.visibility='hidden'
 start=t;clock=performance.now();paused=false;label($('toggle'),'暫停')
 playAudio();draw();top();sound()
}
function finish(){
 t=END;state=2;root.classList.add('done');stop();draw();top()
 root.dispatchEvent(new CustomEvent('yunhu:complete',{bubbles:true}))
}
function toggle(){if(M.open||dragging)return;if(state!==1)run(state===0?entry:0);else if(paused)run();else stop()}
function set(t0){
 t=Math.max(0,Math.min(END,t0));clock=performance.now();start=t
 if(state===2){state=1;root.classList.remove('done')}
 if(A.readyState>0&&!dragging)try{A.currentTime=t}catch(_){}
 sound();draw()
}
function seekTo(t0){if(M.open)return;if(state!==1){run(t0);return}set(t0);top()}
function tick(stamp){
 requestAnimationFrame(tick)
 if(document.hidden)return
 if(state===0){
  if(ready&&stamp>nextTitle){E.cover(stamp*.001);nextTitle=opts.matches?Infinity:stamp+42}
  return
 }
 if(!paused&&!dragging&&state!==2){
  t=Math.min(END,start+(stamp-clock)/1000);t=Math.max(start,t)
  if(!A.paused&&A.readyState>=2&&!A.seeking&&Math.abs(t-A.currentTime)>.24)A.currentTime=t
  if(t>=END){finish();return}
  if(t-drawn>=.028||t<drawn)draw()
  sound()
 }
}
function volume(){
 blocked=false;silent=!silent;A.muted=silent;root.classList.toggle('muted',silent)
 label($('volume'),silent?'開啟聲音':'靜音')
 if(!silent){window.foley?.wake();if(!paused&&A.paused)playAudio()}sound();top()
}
function chapters(){
 if(M.open){M.close();return}
 menuResume=state===1&&!paused
 if(menuResume)stop()
 for(const [i,b] of Array.from($('choices').children).entries())b.classList.toggle('at',i===part)
 $('chap').setAttribute('aria-expanded','true');M.showModal();top()
}
parts.forEach(([s,n,v])=>{
 const b=document.createElement('button');b.innerHTML='<b>'+n+'</b>'+v+'<small>'+time(s)+'</small>'
 b.onclick=()=>{menuResume=false;M.close();run(s)}
 $('choices').append(b)
 if(s){const m=document.createElement('b');m.style.left=(100*s/END)+'%';document.querySelector('.line').append(m)}
})
$('chap').onclick=chapters;$('exit').onclick=()=>M.close()
M.addEventListener('click',e=>{if(e.target===M)M.close()})
M.addEventListener('close',()=>{$('chap').setAttribute('aria-expanded','false');if(menuResume)run();menuResume=false})
$('play').onclick=()=>run(entry);$('toggle').onclick=toggle;$('volume').onclick=volume
$('back').onclick=()=>seekTo(t-5);$('again').onclick=()=>run(0);$('skip').onclick=()=>run(parts[parts.length-1][0])
$('subs').onclick=()=>{show=!show;$('subs').setAttribute('aria-pressed',show);draw();top()}
$('seek').onpointerdown=e=>{dragging=true;resumeAfter=!paused;stop();$('seek').setPointerCapture(e.pointerId)}
$('seek').oninput=e=>{set(+e.target.value);top()}
function release(){if(!dragging)return;dragging=false;if(t>=END)finish();else if(resumeAfter)run();else set(t)}
$('seek').addEventListener('lostpointercapture',release);$('seek').onpointerup=release;$('seek').onpointercancel=release
$('seek').onchange=()=>{if(t>=END&&!dragging)finish()}
$('full').onclick=async()=>{try{if(document.fullscreenElement||document.webkitFullscreenElement){await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}
 else{await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)}}catch{}top()}
if(!root.requestFullscreen&&!root.webkitRequestFullscreen)$('full').hidden=true
if($('full').hidden)$('full').style.display='none'
const album=$('album'),sheet=$('inkSheet'),keep=$('keep')
let making=false
$('save').onclick=()=>{
 if(!album.open)album.showModal()
 if(making||sheet.hasAttribute('src'))return
 making=true
 const out=document.createElement('canvas');out.width=2560;out.height=1440
 const ctx=out.getContext('2d');ctx.scale(1.6,1.6);E.lastPage(ctx)
 function present(blob){
   making=false
   if(!blob){$('inkStatus').textContent='畫作未能載入，請關閉後再試。';return}
   const url=URL.createObjectURL(blob)
   sheet.onload=()=>{$('inkStatus').hidden=true;sheet.hidden=false;keep.hidden=false}
   sheet.onerror=()=>{sheet.removeAttribute('src');URL.revokeObjectURL(url);$('inkStatus').textContent='畫作未能載入，請關閉後再試。'}
   sheet.src=url;keep.href=url
   out.width=out.height=1
 }
 out.toBlob(present,'image/png')
}
$('leaveAlbum').onclick=()=>album.close()
album.onclose=()=>top()
album.addEventListener('click',e=>{if(e.target===album)album.close()})


screen.addEventListener('click',e=>{if(state===2){top();return}
 if(e.pointerType==='touch'&&state===1&&!paused&&root.classList.contains('quiet')){top();return}
 toggle()})
root.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&state>0)top()})
root.addEventListener('focusin',top)
document.addEventListener('keydown',e=>{
 if(album.open||M.open||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.target.tagName==='INPUT'&&e.key!==' ')return
 if(e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key))return
 switch(e.key){
  case ' ':case 'Enter':toggle();break
  case 'ArrowLeft':seekTo(t-5);break
  case 'ArrowRight':seekTo(t+5);break
  case 'm':volume();break
  case 'f':$('full').click();break
  default:return
 }
 e.preventDefault()
})
/* 切出去再回來，自己接著播 */let away=false
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!paused&&state===1){away=true;stop()}}else if(away){away=false;if(state===1&&paused)run()}})
window.addEventListener('pagehide',()=>{if(!paused)stop()})
E.title()
let orientation=innerWidth>innerHeight
window.addEventListener('resize',()=>{if((innerWidth>innerHeight)!==orientation){orientation=innerWidth>innerHeight;E.title()}})
E.loaded.then(()=>{ready=true;$('load').hidden=true;if(autostart)run(requested);else E.cover(0)}).catch(()=>{issue('畫卷未完整載入，點此重新開啟');$('load').onclick=()=>location.reload()})
requestAnimationFrame(tick)
})()
