// 望月丘陵 • Chapter & interactive score. Loaded only with the local hills.
window.moonChapter29=function({T,R,MQ,B,player,stop,walking,restoreView,vendor,sound48,walkable,getYaw,toast32,go,tracked,select,npc,where,mute,volume,getItems,save,knock40}){
 window.installEnding33({T,R,MQ,B,player,stop,mute,volume,knock40});
 const api=R.api,models=api.models,zone=R.zone;
 const W=(x,z)=>[3000+x,z],quest=id=>MQ.list.find(q=>q.id===id),state=id=>MQ.st(id),done=id=>!!state(id)?.done;
 const say=(npc,pages)=>({type:'talk',npc,pages});
 const mini=(game,x,z,label,hint)=>({type:'mini',game,at:W(x,z),r:4,label,hint,action:hint});
 const visit=(x,z,label,pages)=>({type:'visit',at:W(x,z),r:3,label,say:pages});
 const night49=window.moonNight49({R,MQ,sound48});
 const lit49=()=>!!done('moon_s04')&&!!getItems().light49;
 MQ.npc('mochi',{name:'小影',xz:W(40,-66.2)});
 MQ.def({id:'moon_shadow',name:'被偷走的影子',map:'moon',giver:'mochi',est:24,mark49:1.6,
   pre:['moon_s04'],ready49:lit49,
   intro:['小影｜欸，你看得見我？再把燈靠近一點……我的腳底下，還有黑黑一團嗎？','你｜你跳得那麼高，底下連一點影子也沒有。','小影｜昨晚追著自己的影子，一腳踩進鏡湖。水裡的倒影散成九片，一陣風全吹跑啦。','小影｜有一片被魚叼走了。拿根釣竿，幫我把牠引到岸邊好不好？'],
   ask:'提著流螢燈找回九片影子。先在鏡湖南岸釣起一條魚，再沿著碎片留下的線索走。',
   steps:[
    {type:'fish47',game:'shadowFish',at:W(55,39.45),r:2.5,label:'在鏡湖釣起一條魚',hint:'鏡湖南岸，釣起任一條魚，找回第一片。'},
    {...mini('burrow47',-85.52,-39.83,'挖開鬆土','第一片沾著紅漆。到狐狸小徑的小祠堂前，挖開兔爪印下的鬆土。'),r:1.95,
      say:['你｜第二片壓著一圈花紋，跟月崖的銅鐘一樣。','你｜一共十個小凹點。站到鐘繩下，一口氣敲十下試試。']},
    {...mini('toll47',0,-91.7,'拉鐘繩','月崖，站到銅鐘下方。連敲十響，節奏會愈來愈快。'),r:1.22},
    {type:'hold',at:W(-36,-68),r:1.65,sec:3.5,label:'用提燈把碎片引出水面',hint:'第三片上黏著一隻流螢。到螢火谷的潭邊，按住提燈照向水面。',say:['你｜第四片浮起來了。上面纏著一條風鈴的紙尾，還在響呢。']},
    {...mini('wind48',-66.63,-19.05,'解開紙尾','到風鈴廊中段，按穩夾住黑影的那枚風鈴。'),r:2.5,index48:0,shard49:1,say:['你｜第五片輕得像一片紙。背後有三個沾著花粉的小爪印。']},
    {type:'collect',at:W(-55,30),r:6,count:3,item:'tracks49',model:'tracks49',itemName:'花粉腳印',label:'沿著腳印走',hint:'花語坡，找三處金色爪印。最後一處壓著第六片。',spots49:[W(-55,30),W(-53,32),W(-51,34)],say:['你｜第六片！怎麼有股烤餅的香味？']},
    {...mini('riddle49',-5.55,45.24,'問熊熊大人那盤月見餅','去月見餅攤。熊熊大人把第七片當成焦掉的餅皮了。'),r:2.2,shard49:1},
    {...mini('lift49',0,45,'在祭台照出第八片','第七片背後寫著「桌底」。到祭台前，用燈光照出跑動的影子。'),r:2.25,shard49:1},
    {...mini('last49',0,7,'接住枝頭的黑影','第八片指向老櫻樹。到樹南邊，接住落下的最後一片。'),r:2.25,shard49:1},
    {...mini('shadow',40,-66.2,'替小影拼回影子','九片找齊了。回影之岩，把小影的輪廓拼回來。'),r:2.45},
    say('mochi',['小影｜等一下，我試試……一、二、跳！','小影｜牠也跳了！這回我走慢一點，讓牠跟得上。','小影｜我的月燈送你。謝謝你一路提著光來找我。'])],
   reward:{c:240,t:'影之岩月燈'}});
 const oldShadow=state('moon_shadow');
 if(oldShadow&&!oldShadow.done&&!oldShadow.trail49){
   if(!oldShadow.trail47&&oldShadow.s>0)oldShadow.s+=2;
   if(oldShadow.s>=3)oldShadow.s=3;
   oldShadow.trail49=1;save();
 }
 // Retire the fishing errand without granting a catch or leaving an active lock.
 MQ.retire49();

 MQ.def({id:'moon_mirror',name:'鏡中世界',map:'moon',giver:'xingguan',est:6,
   intro:['佐藤爺爺｜我在湖邊畫的那幅山水，連畫框一起掉進水裡了。','佐藤爺爺｜往水裡走吧。找到有金框的立體山水，穿過畫裡的湖岸就能回來。若是迷了路，看看腳下的花。'],
   ask:'走進鏡湖，穿過鏡面迷宮，找到金框山水畫。',
   steps:[{type:'mirrorWalk',at:W(55,30),hint:'走進鏡湖，穿過盡頭的立體山水畫。'}],
   reward:{c:380,t:'晴子的約定・樂曲收藏'}});
 const prior31=state('moon_mirror');
 if(prior31&&!prior31.done&&prior31.s>0){prior31.s=0;prior31.b=0;save();}
 function lake31(){
   const s=state('moon_mirror'),active=!!s&&!s.done;
   zone.setLake31(active);
   if(!active||live||R.maze31||!walking()||Math.hypot(player.pos.x-3055,player.pos.y-30)>7.34)return;
   stop();player.path=[];player.target.copy(player.pos);window.moonBusy29=true;
   const finish=won=>{
    try{
     player.pos.set(3055,40.2);player.target.copy(player.pos);player.path=[];
     restoreView();
     if(won){zone.setLake31(false);MQ.mirrorExit31();}
    }finally{R.maze31=null;window.moonBusy29=false;}
   };
   try{R.maze31=window.moonMirror31({T,stop,finish,play});}
   catch(e){finish(false);throw e}
 }
 const css=document.createElement('style');
 css.textContent=[
 '.inMoon29 #actStack{bottom:calc(env(safe-area-inset-bottom,0px) + 48px)!important;left:auto!important;right:max(16px,env(safe-area-inset-right,0px))!important;transform:none!important;align-items:flex-end}.inMoon29 #actStack #qChip{position:static!important;white-space:normal;min-height:44px;max-width:58vw}.inMoon29 #qTrack{max-height:105px;overflow:auto}.inMoon29 #moonBook{max-width:68vw;font-size:14px}#moonPanel{position:fixed;inset:0;z-index:5100;display:grid;place-items:center;background:#0c102660;padding:12px;overscroll-behavior:contain;color:#fff8e8;font:500 16px/1.55 "Microsoft JhengHei",sans-serif}',
 '#moonPanel *{box-sizing:border-box}#moonPanel article{width:min(490px,100%);max-height:94dvh;overflow:auto;background:linear-gradient(165deg,#442d28,#2e1e1c 66%);border:1.5px solid #cd9e58;box-shadow:inset 0 0 0 4px #291713,inset 0 0 0 5px #f8c3723b,0 20px 80px #1b0c0991;border-radius:22px;padding:19px 22px 22px;position:relative;text-align:center;scrollbar-width:thin}',
 '#moonPanel button,#moonBook{margin:0;color:#ffe9c0;font:700 15px/1.45 "Microsoft JhengHei",sans-serif;cursor:pointer;border:1px solid #ecc99175;background:#472e28;border-radius:22px;min-height:44px;padding:9px 14px;touch-action:manipulation}',
 '#moonPanel button:disabled{opacity:.52;cursor:default}#moonPanel button:active{transform:scale(.97)}#moonPanel button[data-on],#moonPanel button.hot{background:linear-gradient(#ffd782,#ecad43);color:#421e11}#moonPanel .x{position:absolute;right:12px;top:12px;width:42px;padding:0;font-size:23px;background:transparent;border:none}',
 '#moonPanel header{letter-spacing:.2em;font-size:12px;color:#ecd6ad}#moonPanel h2{font-size:22px;margin:4px 28px 7px;letter-spacing:.045em;color:#ffd485}#moonPanel p{font-size:15px;margin:4px 0 13px;color:#ffe7c1}#moonPanel .box{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:13px}#moonPanel .choices{display:flex;justify-content:center;gap:7px;flex-wrap:wrap;width:100%}',
 '#moonPanel .choices button{flex:1;padding:9px 6px;min-width:40px}#moonPanel .drawing{width:100%;max-height:35vh;display:block;overflow:visible}#moonPanel .reply{min-height:1.6em;color:#ffd397;margin:10px 0 0}#moonPanel .row29{display:flex;width:100%;text-align:left;align-items:center;gap:8px;padding:10px 12px}#moonPanel .row29 span{flex:1}#moonPanel small{display:block;font-size:13px;font-weight:500;opacity:.92}',
 '#moonBook{position:fixed;left:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 185px);background:#191c3ada;z-index:18;border-radius:22px;box-shadow:0 4px 14px #1114}#moonBook[hidden]{display:none}#moonPanel .art{position:relative;width:100%;max-width:375px}#moonPanel .art button{position:absolute;border-radius:50%;width:39px;min-height:39px;padding:0;transform:translate(-50%,-50%)}#moonPanel .art button[data-on]{box-shadow:0 0 20px #ffe690}',
 '@media(max-width:460px){#moonPanel article{padding:15px 13px}#moonPanel h2{font-size:19px}#moonPanel .choices button{font-size:14px}#moonBook{bottom:calc(env(safe-area-inset-bottom,0px) + 203px)}}'
 ].join('\n');document.head.appendChild(css);
 const el=(tag,cls,parent,txt='')=>{const a=document.createElement(tag);if(cls)a.className=cls;a.textContent=txt;parent.appendChild(a);return a};
 const btn=(p,t,fn,c='')=>{const a=el('button',c,p,t);a.type='button';a.onclick=fn;return a};
 const book=btn(document.body,'☾　月見簿',()=>journal());book.id='moonBook';book.hidden=true;
 const songs=new Map();
 function play(note){
  if(mute())return;
  let a=songs.get(note);
  if(!a){a=new Audio(B+'audio/'+note+'.mp3');a.volume=.56;songs.set(note,a);}
  a.currentTime=0;a.play().catch(()=>{});
 }
 const hush=()=>songs.forEach(a=>a.pause());

 let live=null;
 function panel(title,hint,callback){
  if(live)return;
  stop();player.path=[];player.target.copy(player.pos);
  window.moonBusy29=true;
  const root=el('div','',document.body);root.id='moonPanel';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',title);
  const card=el('article','',root),timers=[];let raf=0,finished=false;
  const later=(f,ms)=>timers.push(setTimeout(f,ms));
  const close=ok=>{
   if(!root.isConnected)return;
   cancelAnimationFrame(raf);timers.forEach(clearTimeout);live?.cleanup?.();hush();root.remove();live=null;window.moonBusy29=false;
   window.removeEventListener('keydown',key,true);if(callback)callback(!!ok);
  };
  const key=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();close(finished)}else if((e.code==='Space'||e.code==='Enter')&&live.hit){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!finished)live.hit();}};
  window.addEventListener('keydown',key,true);
  el('header','',card,'望 月 丘 陵　✧　月 見 簿');btn(card,'×',()=>close(finished),'x').setAttribute('aria-label','關閉');
  el('h2','',card,title);const msg=el('p','',card,hint),box=el('div','box',card),reply=el('p','reply',card);reply.setAttribute('aria-live','polite');
  const finish=(txt='完成了，月光亮了起來。')=>{if(finished)return;finished=true;reply.textContent=txt;box.querySelectorAll('button').forEach(o=>o.disabled=true);later(()=>close(true),850)};
  const loop=fn=>{const step=t=>{if(!finished&&root.isConnected){fn(t);raf=requestAnimationFrame(step)}};raf=requestAnimationFrame(step)};
  live={box,msg,reply,later,close,loop,finish};return live;
 }

 const notes=['C','D','E','G','A'];
 function begin(st,cb){
  const s=panel(st.label,st.action||st.hint||'',cb);
  return window.moonHands31({s,st,el,btn,play,mute,B,night49});
 }
 for(const k of ['starDial','cook','flowers','tune'])MQ.mini(k,begin);
 window.moonCraft49({T,R,MQ,panel,models,el,btn,night49,stop,player});

 const crane48=window.moonCrane48({T,R,player,stop,play,hush});
 MQ.mini('crane48',(st,cb)=>crane48.launch(st,ok=>{
  if(ok&&state('moon_s08'))state('moon_s08').flown48=true;
  cb(ok);
 }));
 // Momentary, in-world pickups. The meshes stay hidden between actions.
 let drop47=null,strike47=0;
 const gong=zone.story.gong;
 const echo47=new T.Mesh(new T.RingGeometry(.96,1,48),new T.MeshBasicMaterial({color:0xffd782,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
 echo47.visible=false;echo47.position.copy(gong.position);echo47.position.y+=2.23;
 echo47.rotation.x=-Math.PI/2;R.sc.add(echo47);
 const sparkle47=new T.Group();R.sc.add(sparkle47);sparkle47.visible=false;
 const starMat=new T.MeshBasicMaterial({color:0xffebaa,toneMapped:false});
 const starGeo=new T.OctahedronGeometry(1);
 for(let i=0;i<16;i++)sparkle47.add(new T.Mesh(starGeo,starMat));
 function showFragment(i,x,z,height){
   if(drop47)drop47.obj.visible=false;
   const obj=models['Shard'+i];obj.visible=true;
   obj.traverse(o=>{if(o.isMesh&&o.material?.emissive)o.material.emissive.setHex(0x532487)});
   sparkle47.visible=true;
   drop47={obj,x,z,height,start:performance.now(),state:state('moon_shadow')};
 }
 const dirt=new T.Group();dirt.visible=false;R.sc.add(dirt);
 const clay=new T.MeshLambertMaterial({color:0x87503e}),earth=new T.MeshLambertMaterial({color:0x382330});
 const lump=new T.IcosahedronGeometry(1,1),soil=zone.ground(-85.52,-39.83);
 dirt.position.set(-85.52,soil+.07,-39.83);
 const mound=(mat,x,y,z,w,h,d)=>{
   const pebble=new T.Mesh(lump,mat);pebble.scale.set(w,h,d);pebble.position.set(x,y,z);dirt.add(pebble);return pebble;
 };
 const hole=mound(earth,0,.014,0,.56,.075,.47);
 for(let i=0;i<12;i++){const a=i*2.4,r=.12+i*.027;
   mound(clay,r*Math.cos(a),.05,r*Math.sin(a),.18+.06*Math.sin(i),.13,.145);}
 for(const j of [-1,1])mound(earth,j*.09,.208,-.06,.062,.035,.144);
 let lastDig=-1000;
 MQ.mini('burrow47',(st,cb)=>{
   const s=state('moon_shadow'),now=performance.now();
   if(now-lastDig<620||!s||s.done||s.s!==1)return;
   lastDig=now;play('C');s.dug47=(s.dug47||0)+1;
   if(s.dug47<3){save();MQ.refresh40();toast32(s.dug47===1?'挖開表土，底下有東西在發亮。':'再挖深一點，快碰到了！',1300);return}
   showFragment(2,-85.52,-39.83,0);cb(true);
 });
 MQ.mini('toll47',(st,cb)=>{
   const s=state('moon_shadow'),now=performance.now();
   if(!s||s.done||s.s!==2)return;
   if(s.tolls47>=10){
     if(now-strike47<880)return;
     if(Math.hypot(player.pos.x-3000,player.pos.y+91.7)>1.82){
       toast32('走到鐘繩下，撿起發亮的碎片。',1700);return;
     }
     play('A');cb(true);return;
   }
   if(now<(MQ.nextBell49||0))return;
   MQ.nextBell49=now+1110-92*(s.tolls47||0);
   strike47=now;night49.toll(s.tolls47||0);s.tolls47=(s.tolls47||0)+1;
   if(s.tolls47<10){save();MQ.refresh40();toast32('鐘聲　'+s.tolls47+' / 10'+(s.tolls47===9?'　鐘裡有東西鬆動了！':''),900);return}
   save();MQ.refresh40();
   showFragment(3,0,-91.7,2.45);
   toast32('第十響！第三片從鐘裡掉下來了。',2300);
 });
 function trail47(){
   const s=state('moon_shadow'),now=performance.now();
   const t=(now-strike47)/1000;
   if(MQ.nextBell49&&now>=MQ.nextBell49){MQ.nextBell49=0;MQ.refresh40()}
   echo47.visible=strike47>0&&t<.91;
   if(echo47.visible){
     echo47.scale.setScalar(.52+1.2*t);echo47.material.opacity=.78*Math.max(0,1-t/.91);
   }
   dirt.visible=!!s&&!s.done&&s.s===1;
   if(dirt.visible){
     const a=(s.dug47||0)/3;
     for(let i=1;i<=12;i++){
       const o=dirt.children[i],ang=2.4*(i-1),r=.12+(i-1)*.027+a*.58;
       o.position.set(Math.cos(ang)*r,.05+.15*Math.max(0,1-(now-lastDig)/450),Math.sin(ang)*r);
     }
     dirt.children[13].visible=dirt.children[14].visible=!a;
     hole.scale.x=.54+.14*a;
   }
   const waiting=s&&!s.done&&s.s===2&&s.tolls47>=10;
   if(waiting&&!drop47){showFragment(3,0,-91.7,2.45);drop47.start=now-1100}
   if(!drop47)return;
   const {obj,x,z,start,height}=drop47,u=(now-start)/1000;
   if((!waiting&&u>2.35)||drop47.state!==s){obj.visible=sparkle47.visible=false;drop47=null;return}
   const fall=Math.min(1,u/.82),fade=waiting?1:Math.min(1,(2.35-u)*2);
   const y=height>2?height-(height-.32)*fall*fall+.18*Math.abs(Math.sin(Math.max(0,u-.82)*8))*Math.max(0,1.7-u):height+.75*fall;
   const side=height>2?.29*fall:height===0?.68*fall:0;
   const front=z+(height>2?.22*fall:0);
   obj.position.set(x+side,zone.ground(x+side,front)+y+(waiting?.065*Math.sin(3*u):Math.max(0,u-1.48)*1.28),front);
   sparkle47.position.copy(obj.position);
   sparkle47.children.forEach((o,i)=>{
     const a=i*2.4+u*1.85,d=.28+.16*Math.sin(i+u*4);
     o.position.set(Math.sin(a)*d,.22+.39*Math.cos(a*2.65),Math.cos(a)*d);
     const r=(.021+.017*Math.sin(9*u+2*i))*fade;o.scale.set(r,r*2.8,r);
   });
   obj.rotation.y=u*1.7;obj.scale.setScalar(1.64*fade);
 }
 MQ.mini('keepsake47',(st,cb)=>{
   const ui=panel('風鈴廊・紅線結','第五排的西邊，有一枚風鈴的紙條被風吹得捲了起來。',cb);
   if(!ui)return;
   const {box,reply,finish}=ui,strip=el('div','wish47',box);
   strip.style.cssText='position:relative;border-radius:3px 3px 7px 7px;padding:24px 19px 16px;color:#55332e;background:linear-gradient(120deg,#ffefd0,#f2d4a4);box-shadow:0 6px 24px #0b051679,inset 0 0 0 5px #eed099,inset 0 0 0 6px #b87853;writing-mode:vertical-rl;letter-spacing:.14em;font:700 19px/1.9 serif;min-height:166px;transform:rotate(-3deg);transition:transform .32s';
   strip.textContent='晴子・小鹿　永遠是好朋友';
   const tie=el('i','',strip);tie.style.cssText='position:absolute;width:9px;height:26px;background:#b6252d;border-radius:5px;top:-11px;left:calc(50% - 4px);box-shadow:0 2px 0 #8c3321';
   const flip=btn(box,'翻到背面',()=>{
     flip.disabled=true;play('G');strip.style.transform='rotateY(90deg)';
     ui.later(()=>{
       strip.replaceChildren(tie,document.createTextNode('流螢潭旁　大石頭下　便當盒'));
       strip.style.transform='rotate(2deg)';
       reply.textContent='背面還畫了一條小溪，溪邊點著幾顆金色的光。';
       flip.textContent='記下地點';flip.disabled=false;flip.onclick=()=>finish('把紙條輕輕掛回原處。');
     },340);
   },'hot');
 });

 const rewards={moon_s01:'FoxTail',moon_s02:'Feather',moon_s03:'TunedChime',moon_s04:'FireflyLamp',moon_s09:'SproutLight',moon_shadow:'MoonLantern'};
 const audio={moon_mirror:'Promise'};
 // Only show a landmark during hide-and-seek. The precise spot stays off the map.
 const search31=[[-22,78,'月光茶亭'],[-1,44,'祭典草原'],[-82,-38,'狐狸小徑']];
 const area31=q=>q.id==='moon_s09'&&!done(q.id)&&search31[state(q.id)?.s];
 const xz=q=>{
  const area=area31(q);if(area)return W(area[0],area[1]);
  const st=q.steps[state(q.id)?.s];
   if(st?.game==='fireflies')return hunt32.target(state(q.id))||st.at;
   const p=st?where(q.id):npc(q.giver);
  if(!p)return null;
  return st?.type==='collect'?p.find((a,i)=>!(state(q.id).b&(1<<i))):p;
 };
 function direction(q){
  const p=xz(q);if(!p)return q.id==='moon_shadow'?'提起流螢燈':'找找小鎮的阿嬤';
  const local=p[0]>2600,here=!!R.k;
  if(local!==here)return local?'從天后山北方的月門回到丘陵':'由月見石階南側的月門回小鎮';
  const x=p[0]-player.pos.x,z=p[1]-player.pos.y,d=Math.hypot(x,z);
  if(area31(q)&&d<12)return '轉個角度找找看';
   if(q.steps[state(q.id)?.s]?.game==='fireflies'){
     if(mounted()&&d<12)return '還是走路慢慢靠近吧。';
     if(hunt32.available(state(q.id)))return '可以捉了';
    if(d<2.2)return '等牠停下';
   }else if(d<2.2)return '就在身邊';
  return ['東','東南','南','西南','西','西北','北','東北'][(Math.round(Math.atan2(z,x)*4/Math.PI)+8)%8]+'方 '+Math.round(d)+' 公尺';
 }
 let equipped='',prop=null;
 function wear(id){
  if(id==='moon_main'||id==='moon_s02'){MQ.wear59(id);return}
  if(prop){if(prop.isSprite){prop.material.map.dispose();prop.material.dispose()}prop.removeFromParent?.();if(prop.parent)prop.parent.remove(prop);prop=null;}
  equipped=equipped===id?'':id;
  getItems().moonWear=equipped;save();
  if(!equipped)return;
  if(id==='moon_s07'){
   const cv=document.createElement('canvas');cv.width=384;cv.height=80;
   const ctx=cv.getContext('2d');ctx.font='bold 40px sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffe8b4';ctx.strokeStyle='#473953';ctx.lineWidth=7;
   ctx.strokeText('✦ 數星星的人 ✦',192,54);ctx.fillText('✦ 數星星的人 ✦',192,54);
   prop=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));
   prop.scale.set(1.45,.302,1);prop.position.y=2.15;player.root.add(prop);return;
  }
  const key=rewards[id],src=models[key];if(!src)return;
  const head=['Feather','SproutLight'].includes(key),tail=key==='FoxTail';
  const item=src.clone(true);item.visible=true;item.position.set(0,0,0);item.rotation.set(0,0,0);
  const bb=new T.Box3().setFromObject(item),sz=bb.getSize(new T.Vector3()),c=bb.getCenter(new T.Vector3());
  const f=(head?.35:.48)/Math.max(sz.x,sz.y,sz.z,.001);
  item.scale.multiplyScalar(f);item.position.set(-c.x*f,-bb.min.y*f,-c.z*f);
  prop=new T.Group();prop.add(item);prop.userData.noMerge=true;
  prop.position.set(head?(key==='Feather'?.29:0):tail?0:.54,head?(key==='SproutLight'?1.93:1.45):tail?.32:.6,tail?-.26:0);
  player.root.add(prop);
 }
 // One cached, north-up plan shared by the compass and journal.
 const points=[[-.2,94,'月門'],[-22,78,'茶亭'],[0,45,'祭典草原'],[-55,30,'花語坡'],[55,30,'鏡湖'],[0,0,'櫻之丘'],[-62,-25,'風鈴林'],[62,-30,'觀星台'],[-82,-38,'狐狸小徑'],[-35,-70,'螢火谷'],[40,-68,'影之岩'],[0,-87,'月崖']];
 const plan=document.createElement('canvas');plan.width=plan.height=640;
 const pen=plan.getContext('2d');pen.translate(320,320);pen.scale(3,3);
 const ink=(x,y,r,c)=>{pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fillStyle=c;pen.fill()};
 pen.fillStyle='#1b2646';pen.fillRect(-107,-107,214,214);
 for(let y=-93;y<=97;y+=2)for(let x=-96;x<=96;x+=2){
   const h=Math.min(1,Math.max(0,(zone.ground(x,y)+4)/22));
   pen.fillStyle='hsl('+(185+h*40)+' 32% '+(29+19*h)+'%)';pen.fillRect(x,y,2.1,2.1);
 }
 pen.lineWidth=1.9;pen.strokeStyle='#e5cea0';pen.lineCap='round';pen.lineJoin='round';
 for(const path of zone.paths){pen.beginPath();for(const [x,z] of path)pen.lineTo(x,z);pen.stroke()}
 ink(55,30,8.6,'#65becd');
 for(const [x,z] of points)ink(x,z,2,'#ffe1b5');
 ink(0,0,4.2,'#f2a5be');
 function map(ctx,w,h,small){
  const x=player.pos.x-3000,z=player.pos.y,s=small?w/83:w/214,m=w/2-(small?x*s:0),n=h/2-(small?z*s:0);
  ctx.save();ctx.fillStyle='#17243c';ctx.fillRect(0,0,w,h);ctx.translate(m,n);ctx.scale(s,s);
  ctx.drawImage(plan,-320/3,-320/3,640/3,640/3);
  const q=quest(tracked()),dest=q&&!done(q.id)?xz(q):null;
  if(dest){
   const dx=dest[0]>2600?dest[0]-3000:0,dz=dest[0]>2600?dest[1]:94;
   ctx.beginPath();ctx.arc(dx,dz,area31(q)?9:4,0,7);ctx.strokeStyle='#ffd86f';ctx.lineWidth=1;ctx.stroke();
  }
  ctx.font='bold '+(small?7.2:6.4)+'px sans-serif';ctx.textAlign='center';ctx.lineWidth=1.7;ctx.strokeStyle='#1c2447';ctx.fillStyle='#fff3ca';
  for(const [a,b,name] of points){
   const Y=b+(b< -80?9:-5);if(small&&(Math.hypot(a-x,Y-z)>34||Math.abs(z-Y)<6))continue;
   ctx.strokeText(name,a,Y);ctx.fillText(name,a,Y);
  }
  ctx.translate(x,z);ctx.rotate(Math.PI-player.rotY);
  ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4.5,4.8);ctx.lineTo(0,2.6);ctx.lineTo(-4.5,4.8);ctx.closePath();ctx.fillStyle='#ffe082';ctx.strokeStyle='#15142b';ctx.fill();ctx.stroke();ctx.restore();
 }
 R.area66=(x,z)=>{
   if(Math.hypot(x+36.86,z+74.91)<6.7)return '流螢潭';
   let best=Infinity,label=null;
   for(const [a,b,name] of points){const d=Math.hypot(x-a,z-b);if(d<best){best=d;label=name}}
   return label;
 };
 R.mini=(ctx,w,h)=>map(ctx,w,h,true);
 R.atlas=()=>{
  const ui=panel('望月丘陵','上方為北。金色箭頭是你，金圈標出正在追蹤的地點。');
  if(!ui)return;
  const a=el('canvas','',ui.box);a.width=a.height=720;a.style.cssText='width:min(100%,50vh);border-radius:18px';
  map(a.getContext('2d'),720,720,false);btn(ui.box,'打開月見簿',()=>{ui.close(false);journal()},'hot');
 };


 const kept=getItems().moonWear;
 if(kept&&!['moon_main','moon_s01','moon_s03','moon_s05','moon_s09','moon_s10','moon_s08','moon_shadow'].includes(kept)&&done(kept))wear(kept);
 const mounted=MQ.mounted,notifyHunt=msg=>toast32(msg,2600);
 // 螢火燈。每一隻的編號不變，存檔只記已捕捉的編號。停棲點在流螢潭南側步道與草坡。
 function fireflyHunt32(){
   const homeX=3000,reach=1.85,alarm=6.4,perch=1.12,stepHint='還是走路慢慢靠近吧。';
   // Original patch was 9.7 × 10.3 m. Reserve separate, reachable landing places across both banks.
   const anchors=[];
   for(let i=0;i<9;i++)for(let j=0;j<9;j++){
     const x=-42.7+i*2.44+(Math.random()-.5)*.64,z=-75.9+j*2.57+(Math.random()-.5)*.64;
     if([[0,0],[.55,0],[-.55,0],[0,.55],[0,-.55]].every(([a,b])=>R.canWalk(homeX+x+a,z+b)&&Math.abs(zone.ground(x+a,z+b)-zone.ground(x,z))<.66))
       anchors.push([x,z]);
   }
   for(let i=anchors.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[anchors[i],anchors[j]]=[anchors[j],anchors[i]]}
   // All wings, gold cores and soft light share one texture and a single batch.
   function drawSwarm(){
     const film=document.createElement('canvas');film.width=512;film.height=256;
     const c=film.getContext('2d'),glow=c.createRadialGradient(128,128,0,128,128,126);
     for(const [r,v] of [[0,'#fffed4'],[.1,'#fff789ef'],[.24,'#ffcb44aa'],[.49,'#ff922541'],[1,'#ff922500']])glow.addColorStop(r,v);
     c.fillStyle=glow;c.fillRect(0,0,256,256);
     const wing=c.createLinearGradient(263,118,380,24);wing.addColorStop(0,'#a7f4d2ac');wing.addColorStop(1,'#fffdec');
     c.fillStyle=wing;c.strokeStyle='#fff6b9';c.lineWidth=4;
     c.beginPath();c.moveTo(263,117);c.bezierCurveTo(264,48,329,-3,361,16);c.bezierCurveTo(406,45,347,105,263,117);c.fill();c.stroke();
     c.beginPath();c.moveTo(264,116);c.quadraticCurveTo(300,69,348,43);c.lineWidth=2;c.stroke();
     c.strokeStyle='#794025';c.lineWidth=4;
     for(const side of [-1,1]){
       c.beginPath();c.moveTo(320+side*8,171);c.quadraticCurveTo(320+side*13,147,320+side*34,141);c.stroke();
     }
     function oval(x,y,a,b,tint){c.fillStyle=tint;c.beginPath();c.ellipse(x,y,a,b,0,0,6.29);c.fill()}
     oval(320,175,21,19,'#673328');oval(320,196,24,22,'#a55119');
     oval(320,220,31,32,'#ffac28');oval(320,220,27,29,'#ffec65');oval(320,220,21,21,'#fffed8');
     oval(313,169,6,4,'#ffe5b1');
     c.fillStyle='#fffde3';c.beginPath();c.moveTo(446,8);
     for(const [x,y] of [[454,54],[498,64],[454,72],[446,120],[438,72],[394,64],[438,54]])c.lineTo(x,y);
     c.fill();
     const tex=new T.CanvasTexture(film),geo=new T.BufferGeometry(),indices=[],coords=[];
     const pos=new T.BufferAttribute(new Float32Array(10*5*4*3),3).setUsage(T.DynamicDrawUsage);
     for(let i=0;i<10;i++){
       for(const [x,y,w,h] of [[0,0,256,256],[256,0,128,128],[384,0,-128,128],[256,128,128,128],[384,0,128,128]]){
         const a=coords.length/2;
         indices.push(a,a+1,a+2,a,a+2,a+3);
         const l=(x+Math.sign(w))/512,r=(x+w-Math.sign(w))/512,b=1-(y+h-1)/256,t=1-(y+1)/256;
         coords.push(l,b,r,b,r,t,l,t);
       }
     }
     geo.setIndex(indices);geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));geo.setAttribute('position',pos);
     const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,fog:false,toneMapped:false}));
     mesh.name='螢火燈・金羽流螢';mesh.renderOrder=7;mesh.frustumCulled=false;mesh.visible=false;R.sc.add(mesh);
     const right=new T.Vector3(),up=new T.Vector3();
     let k=0;
     function quad(o,x,y,w,h){
       for(let j=0;j<4;j++){
         const dx=x+(j===1||j===2?w:0),dy=y+(j>1?h:0);
         pos.setXYZ(k++,o.x+right.x*dx+up.x*dy,o.y+right.y*dx+up.y*dy,o.z+right.z*dx+up.z*dy);
       }
     }
     return (list,t,cam)=>{
       mesh.visible=!!list?.length;if(!mesh.visible)return;
       right.set(1,0,0).applyQuaternion(cam.quaternion);up.set(0,1,0).applyQuaternion(cam.quaternion);
       k=0;
       for(const o of list){
         const a=t*3.6+o.i*1.25,pulse=.5+.5*Math.sin(a);
         const scale=Math.min(2.55,Math.max(1.29,Math.hypot(o.x-cam.position.x,o.z-cam.position.z)*.15));
         const light=scale*(o.rest?1.02+.27*pulse:.78+.12*pulse);
         const folded=o.rest&&o.length-o.age>.55;
         const w=scale*(folded?.103+.014*pulse:.168+.055*Math.sin(t*30+o.i));
         const h=scale*(folded?.144:.145+.061*Math.cos(t*30+o.i)),size=.235*scale;
         quad(o,-light*.5,-light*.5-.045,light,light);
         quad(o,0,.014,w,h);quad(o,-w,.014,w,h);quad(o,-size*.5,-size*.31,size,size);
         const star=scale*(o.rest?.06+.10*pulse:.042);
         quad(o,.132*scale-star*.5,-.058-star*.5,star,star);
       }
       pos.needsUpdate=true;geo.setDrawRange(0,k*1.5);
     };
   }
   let current=null,bugs=[],draw=null,cool=0;
   const distance=o=>Math.hypot(o.x+homeX-player.pos.x,o.z-player.pos.y);
   function nearest(){
     let best=null,score=Infinity;
     for(const o of bugs){
       const d=distance(o),rank=d+(o.rest?0:1.1);
       if(rank<score){best=o;score=rank;}
     }
     return best;
   }
   let oldX=0,oldZ=0,tipAfter=0;
   const free49={b:0};
   function launch(o,mode){
     const fast=mode===2,alert=mode>0;
     const stride=fast?13:alert?5.4+Math.random()*2.3:5+Math.random()*6;
     let best=-Infinity,to=-1;
     for(let j=0;j<anchors.length;j++){
       if(bugs.some(b=>b.to===j))continue;
       const [x,z]=anchors[j],d=Math.hypot(x-o.x,z-o.z);
       const away=Math.hypot(x+homeX-player.pos.x,z-player.pos.y);
       const score=(alert?Math.min(away,stride+1)*1.35:0)-Math.abs(d-stride)-(d<3.5?8:0)+Math.random()*1.9;
       if(score>best){best=score;to=j}
     }
     if(to<0)return;
     o.to=to;o.fromX=o.x;o.fromZ=o.z;o.fromY=o.y;o.rest=false;o.age=0;
     o.length=Math.max(.45,Math.hypot(anchors[to][0]-o.x,anchors[to][1]-o.z)/(fast?18:alert?3.82:2.1));
     o.mode=mode;o.curve=(Math.random()-.5)*.42;o.wiggle=(Math.random()-.5)*1.2;o.lift=.68+Math.random()*1.02;
     if(fast&&cool<=0){notifyHunt(stepHint);cool=3.8}
   }
   function update(t,dt,cam){
     const s=state('moon_s04'),S=s&&!s.done&&s.s===0?s:free49;
     if(Math.hypot(player.pos.x-2968,player.pos.y+66)>38){
       if(current){draw?.(null);bugs=[];current=null;MQ.huntAction32(false)}
       return;
     }
     if(current!==S){
       draw??=drawSwarm();current=S;bugs=[];cool=0;
       for(let i=0;i<(S===free49?6:10);i++)if(!(S.b&(1<<i))){
         const [x,z]=anchors[i];
         bugs.push({i,x,z,to:i,y:zone.ground(x,z)+perch,tired:0,pace:0});
       }
       for(const o of bugs)launch(o,0);
       oldX=player.pos.x;oldZ=player.pos.y;
     }
     const walked=Math.min(dt*5.3,Math.hypot(player.pos.x-oldX,player.pos.y-oldZ));
     oldX=player.pos.x;oldZ=player.pos.y;
     if(live||!walking()||window.moonBusy29)dt=0;
     cool-=dt;const ride=mounted();
     if(S===free49&&!ride&&dt>0&&t>tipAfter&&Math.hypot(player.pos.x-2968,player.pos.y+66)<13){
       notifyHunt('跟著金色流螢走，等牠停下就能捉來當餌。');tipAfter=t+140;
     }
     for(const o of bugs){
       if(!dt)continue;
       o.age+=dt;
       const d=distance(o);
       if(ride){
         o.tired=o.pace=0;
         if(d<alarm&&o.mode!==2)launch(o,2);
       }else if(!o.rest){
         if(d<5.8){
           o.tired+=dt;o.pace+=walked;
           if(d<3.7&&!o.mode)launch(o,1);
         }else if(d>8){o.tired=Math.max(0,o.tired-dt*.55);o.pace=Math.max(0,o.pace-dt)}
       }
       if(o.rest){
         o.y=zone.ground(o.x,o.z)+perch+.026*Math.sin(o.i+t*2.8);
         if(o.age>o.length){o.tired=o.pace=0;launch(o,ride?2:1)}
         continue;
       }
       const [tx,tz]=anchors[o.to],f=Math.min(1,o.age/o.length),u=f*f*(3-2*f),rise=Math.sin(Math.PI*f);
       const bend=o.curve*rise+.105*o.wiggle*rise*Math.sin(3*Math.PI*f);
       o.x=o.fromX+(tx-o.fromX)*u+(tz-o.fromZ)*bend;
       o.z=o.fromZ+(tz-o.fromZ)*u-(tx-o.fromX)*bend;
       const base=o.fromY+u*(zone.ground(tx,tz)+perch-o.fromY);
       o.y=Math.max(zone.ground(o.x,o.z)+perch-.08,base+rise*(o.lift+.31*Math.sin(13*f+o.i)));
       if(f>=1){
         if(!ride&&o.tired>=3.2+o.i%3*.37&&o.pace>=5.6&&distance(o)<7){
           o.rest=true;o.age=0;o.length=4.2+Math.random()*1.5;o.mode=0;
         }else launch(o,d<alarm?(ride?2:1):0);
       }
     }
     draw(bugs,t,cam);
     MQ.huntAction32(!!available(S));
   }
   function target(S){
     if(current!==S)return null;
     const o=available(S)||nearest();return o?[o.x+homeX,o.z]:null;
   }
   function available(S){
     if(current!==S||mounted()||!walking()||player.seat>=0||player.flyCur>.05)return null;
     let match=null,d=reach;
     for(const o of bugs)if(o.rest&&distance(o)<=d){match=o;d=distance(o)}
     return match;
   }
   function take(S,o){
     if(!o||current!==S||available(S)!==o||S.b&(1<<o.i))return false;
     bugs.splice(bugs.indexOf(o),1);return true;
   }
   function hint(S){
     const count=bits32(S.b);
     const o=current===S?nearest():null;
     const tip='流螢 '+count+'／10　';
     if(!o)return tip+'前往螢火谷';
     if(mounted())return tip+'<br>'+stepHint;
     if(available(S))return tip+'牠停下來了，快抓！';
     const dx=o.x+homeX-player.pos.x,dz=o.z-player.pos.y;
     const a=Math.atan2(dx,-dz)+getYaw();
     const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(a*4/Math.PI)+8)%8];
     return tip+arrow+' '+Math.max(1,Math.round(distance(o)))+' 公尺<br>'+(o.rest?'金色流螢正在休息':'跟上金色流螢，等牠停下');
   }
   return {update,target,available,take,hint,inspect:()=>bugs,
     bait(){
       if(current!==free49||!available(free49))return null;
       const o=available(free49);
       return {hunt:true,t:'✨ 捉螢火蟲餌',f:()=>{
         if(available(free49)!==o)return;
         o.tired=o.pace=0;launch(o,1);const it=getItems();
         it.bait49=(it.bait49|0)+1;it.select49=true;save();MQ.refresh40();
         toast32('螢火蟲餌 × '+it.bait49+'　已掛上溪釣竿，到鏡湖試試。',2600);
       }};
     }};
 }
 const bits32=n=>{let count=0;for(let j=0;j<10;j++)if(n&(1<<j))count++;return count;};
 const hunt32=MQ.hunt32=fireflyHunt32();
 // Local-only rehearsal. Drop the scratch quest data to return to the live journal.
css.textContent+='    .withGrandma32 #actStack{left:auto;right:16px;transform:none;bottom:calc(env(safe-area-inset-bottom,0px) + 54px);align-items:flex-end}\n    @media(max-height:490px) and (min-width:640px){\n      #moonBook{left:50%;bottom:auto;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);max-width:30vw;font-size:13px;min-height:36px}\n      #qTrack{max-width:36vw;font-size:12px}\n    }\n';
 function stamps50(){
   if(false)return [];
   const stamps=MQ.list.filter(q=>q.map==='moon'&&done(q.id)).map(q=>q.id);
   if(getItems().moonComplete50)stamps.push('moon_complete50');
   return stamps;
 }
 let endShow54, lastGift54='';
 function complete54(){
   const jobs=MQ.list.filter(q=>q.map==='moon'&&q.id!=='moon_gate40');
   return jobs.some(q=>q.id==='moon_main')&&jobs.every(q=>done(q.id));
 }
 MQ.mapFinished54=(q,got)=>{
   if(q.map!=='moon'||R.k!=='moon'||false||getItems().moonComplete50||!complete54())return false;
   lastGift54=got.join('　');return true;
 };
 function celebrate50(preview){
   endShow54?.();
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const fx=el('div','',document.body);fx.id='moonFinish54';
   fx.style.cssText='position:fixed;inset:0;z-index:200003;overflow:hidden;pointer-events:none;contain:strict';
   fx.setAttribute('role','status');
   const title=el('div','',fx);
   title.style.cssText='position:absolute;top:38%;left:50%;width:min(96vw,820px,128vh);transform:translate(-50%,-50%);text-align:center;color:#fff5d5;filter:drop-shadow(0 3px 6px #48223a)';
   const art=el('div','',title);
   const wing='<path d="M185 134 Q242 129 310 87 Q342 68 354 86 Q365 104 345 108 Q332 110 336 98 Q340 91 345 98 M220 135 Q300 124 363 92 L418 53 M282 133 Q412 112 468 128 Q411 130 370 146 Q322 166 270 151 M197 150 Q272 152 321 186 Q350 203 387 192 M376 100 Q435 77 487 86 Q462 88 450 98 M122 211 Q209 239 265 208 Q292 191 303 206 Q310 221 290 218"/><path fill="url(#gold54)" stroke="none" d="M267 120 Q295 87 321 88 Q300 109 267 120 M336 155 Q368 150 396 147 Q370 165 336 155 M378 83 Q398 59 422 51 Q415 74 378 83 M246 173 Q291 178 304 196 Q268 192 246 173"/><use href="#blossom54" transform="translate(251 134) rotate(12) scale(.78)"/><use href="#blossom54" transform="translate(381 115) rotate(-15) scale(.42)"/><use href="#star54" transform="translate(437 125)"/><use href="#star54" transform="translate(201 85) scale(.65)"/><use href="#star54" transform="translate(315 53) scale(.5)"/>';
   art.innerHTML=`<svg viewBox="-500 0 1000 326" width="100%" style="display:block;overflow:visible">
    <defs>
     <linearGradient id="gold54" x2="0" y2="1"><stop stop-color="#fff4c4"/><stop offset=".36" stop-color="#fffff4"/><stop offset=".67" stop-color="#ffdf88"/><stop offset=".92" stop-color="#efa751"/><stop offset="1" stop-color="#ffeeb0"/></linearGradient>
     <radialGradient id="mist54"><stop stop-color="#35193b" stop-opacity=".9"/><stop offset="1" stop-color="#511934" stop-opacity="0"/></radialGradient>
     <linearGradient id="pink54" x2="0" y2="1"><stop stop-color="#fffcec"/><stop offset="1" stop-color="#ff879f"/></linearGradient>
     <path id="star54" fill="#fff7ce" stroke="none" d="M0 -21 Q2 -2 14 0 Q2 2 0 21 Q-2 2 -14 0 Q-2 -2 0 -21"/>
     <g id="blossom54" stroke="#fff2ca" stroke-width=".85">${Array.from({length:5},(_,i)=>'<path fill="url(#pink54)" transform="rotate('+72*i+')" d="M0 0 C-16 -6 -24 -34 -7 -37 L0 -31 L7 -37 C24 -34 16 -6 0 0"/>').join('')}<circle r="5" fill="#ffdf76"/></g>
    </defs>
    <ellipse cy="151" rx="443" ry="171" fill="url(#mist54)"/>
    <g fill="none" stroke="url(#gold54)" stroke-width="2">${wing}<g transform="scale(-1 1)">${wing}</g></g>
    <path fill="url(#gold54)" d="M-34 28 A35 35 0 1 0 34 28 Q0 77 -34 28"/><use href="#star54" y="25"/>
    <g stroke="#ffe7a1" fill="none"><path d="M-175 65 Q-114 50 -60 55 L-43 51 M175 65 Q114 50 60 55 L43 51 M-167 204 L-38 204 L-23 198 M167 204 L38 204 L23 198" stroke-width="2"/></g>
    <use href="#blossom54" transform="translate(0 204) scale(.45)"/>
    <text x="6" y="170" font-family="DFKai-SB,KaiTi,serif" font-weight="900" font-size="89" letter-spacing="12" text-anchor="middle" fill="url(#gold54)" stroke="#67334a" stroke-width="5" paint-order="stroke">地圖完成</text>
    <text y="260" text-anchor="middle" font-weight="700" fill="#fff6df" stroke="#482639" stroke-width="5" paint-order="stroke" font-size="31">望月丘陵　✦　月下花見</text>
   </svg>`;
   const note=el('div','',title,'已獲得限定家具組'+(lastGift54?'　'+lastGift54:''));
   note.style.cssText='margin:-5% auto 0;max-width:96%;font:bold clamp(13px,1.9vw,18px) system-ui;color:#fff5d2;text-shadow:0 2px 3px #341629,0 0 5px #37172a';
   const rise=(node,frames,duration,delay=0)=>node.animate(frames,{duration,delay,fill:'both',easing:'ease-out'});
   rise(title,[{opacity:0},{opacity:1,offset:.24},{opacity:1,offset:.86},{opacity:0}],5400);
   let petals;
   if(!still){
     rise(art,[{transform:'scale(.64)',filter:'brightness(2.5)'},{transform:'scale(1.055)',offset:.46,filter:'brightness(1.55)'},{transform:'scale(1)',filter:'brightness(1)'}],1520);
     const shine=el('div','',fx);
     shine.style.cssText='position:absolute;top:39%;left:0;right:0;height:7px;background:radial-gradient(ellipse,#fff,#ffda85aa 31%,transparent 70%);box-shadow:0 0 30px #ffbd9266';
     rise(shine,[{opacity:0,transform:'scaleX(0)'},{opacity:1,offset:.35},{opacity:0,transform:'scaleX(1.3)'}],1280);
     const small=innerWidth<700;
     for(let i=0;i<(small?58:108);i++){
       const star=el('i','',fx),a=i*2.4,r=23+Math.random()*44,x=r*Math.cos(a),y=.72*r*Math.sin(a),s=(i%4?4:13)+Math.random()*7;
       star.style.cssText='position:absolute;left:50%;top:39%;background:#ffefac;width:'+s+'px;height:'+s+'px;clip-path:polygon(50% 0,59% 40%,93% 50%,59% 59%,50% 100%,41% 59%,7% 50%,41% 40%);';
       rise(star,[{opacity:0,transform:'scale(0)'},{opacity:1,offset:.25},{transform:'translate('+x+'vw,'+y+'vh) scale(1)',opacity:1,offset:.55},{transform:'translate('+x*1.15+'vw,'+(y*1.2-10)+'vh) scale(0)',opacity:0}],2100+Math.random()*1700,Math.random()*1600);
     }
     // Folded blossom petals in world space, one draw call.
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute([0,-.65,0,-.43,0,.13,-.27,.48,.22,0,.34,.08,.27,.48,.22,.43,0,.13,0,0,-.07],3));
     geo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);
     petals=new T.InstancedMesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,fog:false}),small?92:175);
     petals.frustumCulled=false;
     petals.position.set(player.pos.x-3000,zone.ground(player.pos.x-3000,player.pos.y)+.18,player.pos.y);
     const temp=new T.Object3D(),colors=[0xffadbf,0xffdaea,0xfff1dd,0xff88a5].map(v=>new T.Color(v).convertSRGBToLinear());
     for(let i=0;i<petals.count;i++)petals.setColorAt(i,colors[i%4]);
     petals.instanceMatrix.setUsage(T.DynamicDrawUsage);R.sc.add(petals);
     const start=performance.now();
     const drift=now=>{
       const t=(now-start)/1000;
       if(!petals||R.k!=='moon'||t>5.6)return;
       for(let i=0;i<petals.count;i++){
         const u=Math.max(0,t-(i%23)*.058),a=i*2.4+u*.86,h=2.1+1.95*Math.sin(i*21.1)**2;
         const r=(.85+i%11*.19)*(1-Math.exp(-u*1.35));
         temp.position.set(r*Math.cos(a)+.28*Math.sin(i+u*2),h*(1-Math.exp(-u*2))-.225*u*u,r*Math.sin(a));
         temp.rotation.set(a+u*1.3,i+u*2.6,a*.6);
         temp.scale.setScalar(Math.min(1,u*4)*(.045+i%7*.014));
         temp.updateMatrix();petals.setMatrixAt(i,temp.matrix);
       }
       petals.material.opacity=Math.max(0,Math.min(1,5.5-t));petals.instanceMatrix.needsUpdate=true;
       requestAnimationFrame(drift);
     };
     requestAnimationFrame(drift);
   }
   const timer=setTimeout(clean,5600);
   function clean(){
     clearTimeout(timer);fx.remove();
     if(petals){R.sc.remove(petals);petals.geometry.dispose();petals.material.dispose();petals.dispose?.();petals=null}
     endShow54=null;
   }
   endShow54=clean;
 }

 const nature=window.archive36?.('moon',stamps50,stop,{T,player,sc:R.sc,zone,models,yaw:getYaw,walk:(x,z)=>R.canWalk(3000+x,z)});
 if(nature)R.moonLife39={
    active:()=>!!R.k&&!window.moonBusy29,
    water:(x,z)=>R.zone.fishing66(x,z),
    spec:(bug,bait)=>nature.species(bug,'',bait),
    bait49:()=>getItems(),
    lampLabel:()=>done('moon_s04')?(lit49()?'收起流螢燈':'提起流螢燈'):'',
    lamp:()=>MQ.lamp49(!lit49()),
    journal:()=>journal(),
    legendary:n=>MirrorFish55.list.some(f=>f.n===n&&f.gate),
    record(n){
      if(!false)nature.record(n);

      if(!MirrorFish55.list.some(f=>f.n===n&&f.site==='鏡湖')||!MQ.shadowCatch47())return;
      showFragment(1,player.pos.x-3000,player.pos.y-.6,.6);
      setTimeout(()=>{if(state('moon_shadow')?.s===1)toast32('釣線上掛著一對影子耳朵！上頭沾著小祠堂的紅漆。',3800)},3300);
    },
    open:nature.open
 };
 function journal(){
  const all=MQ.list.filter(q=>q.map==='moon'&&(q.id!=='moon_gate40'||done(q.id))),finished=all.filter(q=>done(q.id)).length;
  const ui=panel('丘陵手記',finished+' / '+all.length+'　沿途留下的約定');
  if(!ui)return;
  const {box,reply,close}=ui;
  if(nature&&!false)btn(box,'四季圖鑑與獎勵',()=>{close(false);nature.open()}).id='natureBook36';

  if(!false&&done('moon_s08')&&!state('moon_s08').flown48)btn(box,'舊收藏 · 月崖鐘聲',()=>play('Bell'));
  for(const q of all){
   const id=q.id,S=state(id),locked=q.pre?.find(v=>!done(v)),st=q.steps[S?.s];
   const line=btn(box,'',()=>{
    if(S?.done){
     if(id==='moon_s04'){MQ.lamp49(!lit49());close(false);return}

     if(id==='moon_shadow'){reply.textContent='回家打開家具，擺好影之岩月燈，點一下就能開關。';return}
     if(['moon_main','moon_s02','moon_s01','moon_s05','moon_s09','moon_s08'].includes(id)){MQ.wear59(id);reply.textContent='已切換裝備，回背包也能穿脫。';return}
     if(id==='moon_s07'){reply.textContent='稱號「數星星的人」已收到。到 今日功課 → 功德簿 的「名字前的稱號」換上。';return}
     if(id==='moon_s03'){reply.textContent='回到家，從家具裡挑出普通風鈴，掛在牆上。';return}
     if(id==='moon_s10'){reply.textContent='到威利雜貨店買米、麵粉和糖，回家在廚房揉麵、疊糰子。吃下後 10 分鐘內釣魚稀有度增加 2%。';return}
     if(audio[id]){play(audio[id]);reply.textContent='正在播放收藏樂曲。';}

     else{wear(id);reply.textContent=equipped?'已展示 '+q.reward.t:'已收進月見簿';}
     reply.scrollIntoView({block:'nearest'});return;
    }
    if(id==='moon_shadow'&&!lit49()&&!S?.done)MQ.lamp49(true);
    select(id);close(false);
   },'row29');
   if(locked)line.disabled=true;
   if(tracked()===id)line.dataset.on='';
   const name=el('span','',line,(['moon_main','moon_shadow','moon_mirror'].includes(q.id)?'主線　':'')+q.name);
   el('small','',name,locked?'先完成《'+quest(locked).name+'》':id==='moon_shadow'&&!lit49()&&!S?.done?'點一下提起流螢燈，再去影之岩找小影。':S?.done?q.reward.t:(st?.hint||st?.label||(st?'找':'接任務，找')+({shiming:'蒔明',po:'阿嬤',xiaoli:'小銀',hulu:'呼嚕',tuzhang:'兔掌櫃',xingguan:'佐藤爺爺',oldBell40:'月門',mochi:'小影',yueya:'月芽',cake49:'熊熊大人',bloom49:'貓三妹',altar49:'月見祭台'}[st?.npc||q.giver]))+'　·　'+direction(q));
   el('b','',line,locked?'◇':MQ.paused49(q.id)?'暫停中':S?.done?(id==='moon_s04'?(lit49()?'收起燈':'提起燈'):'收藏'):S?(S.s+1)+' / '+q.steps.length:'追蹤');
  }
 }
 const keepers=[[{root:models.Bear},-5.55,.25],[{root:models.Cat},5.55,-.25]];
 // Reuse the silhouette from the original rig. The eyes are baked into the face UVs.
 const mo=models.Mochi,face=mo.getObjectByName('Velvet'),blink={value:0};
 if(face?.material.map){
   const src=face.material;
   const mat=face.material=new T.MeshLambertMaterial({map:src.map,emissiveMap:src.map,emissive:0x695e82});
   mat.onBeforeCompile=shader=>{
     shader.uniforms.blink49=blink;
     shader.fragmentShader='uniform float blink49;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       vec2 eyeUV=vUv;
       vec2 eyeP=(vUv-vec2(vUv.x<.357?.299:.416,.126))*vec2(28.,38.);
       float eyeR=length(eyeP);
       if(eyeR<1.12&&blink49>0.){
         eyeUV.y=.126+(eyeUV.y-.126)/max(.055,1.-blink49);
         if(abs(eyeUV.y-.126)>.026)eyeUV.y=.088;
       }
       vec4 texelColor=mapTexelToLinear(texture2D(map,eyeUV));
       diffuseColor*=texelColor;
     `).replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=texelColor.rgb;');
   };
 }
 const sootGe=new T.BufferGeometry(),smoke=new Float32Array(60*3);
 sootGe.setAttribute('position',new T.BufferAttribute(smoke,3));
 const soot=new T.Points(sootGe,new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying float dim;void main(){vec4 p=modelViewMatrix*vec4(position,1.);dim=1.-min(1.,position.y*1.4);gl_Position=projectionMatrix*p;gl_PointSize=clamp(173.*dim/max(1.,-p.z),1.,56.);}',
  fragmentShader:'varying float dim;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.082,.025,.144,.48*dim*(1.-smoothstep(.03,.50,r)));}'}));
 soot.frustumCulled=false;R.sc.add(soot);
 // The fourth piece rises from the actual pool and follows the lantern back to shore.
 const surfacing=models.Shard1.clone(true),rings=new T.Group();
 R.sc.add(rings,surfacing);rings.visible=surfacing.visible=false;
 const rim49=new T.RingGeometry(.96,1,40);
 for(let i=0;i<3;i++){
   const ring=new T.Mesh(rim49,new T.MeshBasicMaterial({color:0xffe59b,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   ring.rotation.x=-Math.PI*.5;rings.add(ring);
 }
 function poolLight(t,s){
   const active=s?.s===3&&lit49();
   const f=active?MQ.held49():0;
   rings.visible=!!active;surfacing.visible=f>0;
   if(!active)return;
   const x=-36.7,z=-74.25,y=-3.34;
   rings.position.set(x,y+.035,z);
   rings.children.forEach((m,i)=>{
     const w=(t*(f?.79:.36)+i/3)%1;
     m.scale.setScalar(.16+1.44*w);m.material.opacity=(f?.82:.43)*(1-w);
   });
   if(!f)return;
   const a=Math.max(0,(f-.37)/.63)**1.55;
   const px=player.pos.x-3000+.39,pz=player.pos.y-.48,py=zone.ground(px,pz);
   surfacing.position.set(x+(px-x)*a+.56*Math.sin(a*Math.PI),y-.42+Math.min(f*3,1)*1.7+Math.sin(Math.PI*f)*.89+a*(py-y-.42),z+(pz-z)*a);
   surfacing.scale.setScalar(1.72-.73*a);surfacing.rotation.y=t*2.3;
 }
 const lamp=new T.Group();lamp.visible=false;
 lamp.position.set(0,0,0);
 Hill59.furniture(T).then(src=>{
 const item=src.getObjectByName('Lamp').clone();lamp.add(item);
 const bounds=new T.Box3().setFromObject(lamp),ls=.54/bounds.getSize(new T.Vector3()).y;
 lamp.scale.multiplyScalar(ls);lamp.position.sub(bounds.getCenter(new T.Vector3()).multiplyScalar(ls));Hill59.effects(T,lamp,"Lamp");
 }).catch(e=>console.warn(e));
 const carry=new T.Group();carry.add(lamp);carry.position.set(.42,.59,.07);player.root.add(carry);
 const glowTex=R.sc.getObjectByName('月芽')?.children.find(o=>o.isSprite)?.material.map;
 const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffdd63,opacity:.6,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 glow.scale.setScalar(.94);carry.add(glow);
 let groundShadow;
 function restored49(){
   const mask=new T.CanvasTexture(MQ.outline49());
   const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mask,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
   m.rotation.x=-Math.PI/2;m.renderOrder=2;R.sc.add(m);return m;
 }
 function lightState(){
   mo.visible=!!lit49();soot.visible=mo.visible;
   carry.visible=lamp.visible=mo.visible&&R.k==='moon'&&!R.film33;
 }
 MQ.lamp49=on=>{
   if(!done('moon_s04'))return;
   getItems().light49=!!on;save();lightState();MQ.refresh40();
   toast32(on?'流螢燈亮了，去影之岩瞧瞧。':'流螢燈已收起。',2000);
 };
 MQ.extra49=()=>hunt32.bait();
 lightState();
 function cast49(t){
   lightState();
   for(const [av,x,yaw] of keepers){
    const dx=player.pos.x-3000-x,dz=player.pos.y-45.24;
    av.root.rotation.y=dx*dx+dz*dz<16&&dz>0?Math.atan2(dx,dz)*.62:yaw;
    // Upper-body breathing is handled by mountMoon.
    if(av.arms?.[0])av.arms[0].rotation.x=-.12+.12*Math.cos(t*2+x);
   }
   const s=state('moon_shadow'),returned=mo.visible&&s?.s>=10;
   poolLight(t,s);
   if(groundShadow)groundShadow.visible=!!returned;
   if(!mo.visible)return;
   carry.rotation.z=.093*Math.sin(t*3);glow.material.opacity=.51+.116*Math.sin(4*t);
   const u=t%2.8,jump=Math.max(0,Math.sin(Math.min(1,u/.58)*Math.PI))+.68*Math.sin(Math.max(0,Math.min(1,(u-.62)/.49))*Math.PI);
   const squash=Math.min(1,Math.exp(-Math.pow((u-.58)*13,2))+Math.exp(-Math.pow((u-1.11)*14,2)));
   mo.position.set(40+.14*Math.cos(2*t),zone.ground(40,-66.2)+.72*jump,-66.2);
   mo.scale.set(1.78+.21*squash,1.84+.15*jump-.29*squash,1.78);
   mo.rotation.z=.10*Math.sin(3*t);mo.rotation.y=.31+.29*Math.cos(t*.9);
   blink.value=Math.max(0,1-Math.abs((t%3.6)-2.1)*9,1-Math.abs((t%5.1)-1.66)*11);
   if(returned){
     const m=groundShadow??=restored49();
     m.position.set(mo.position.x,zone.ground(mo.position.x,-66.4)+.016,-66.44);
     m.scale.set(.84-.11*jump,.62-.13*jump,1);
     m.material.opacity=.73-.31*jump;
   }
   soot.position.copy(mo.position);
   if(Math.hypot(player.pos.x-3040,player.pos.y+66)<23){
    for(let i=0;i<60;i++){
      const a=i*2.4+t*1.66,b=(i*.137+t*.83)%1,r=.23+b*.26;
      smoke.set([Math.sin(a)*r,b*.62,Math.cos(a)*r-.14],i*3);
    }
    sootGe.attributes.position.needsUpdate=true;
   }
 }
 function reed49(){
   const v=[],ix=[],col=[];
   // Bent ribbons, two-sided. The altar alone uses the bundled arrangement.
   for(let j=0;j<24;j++){
     const a=j*2.4,r=.105+(j%5)*.049,h=j<8?.89+(j%4)*.085:.35+.06*(j%7);
     const strip=(x,y,z,w,c)=>{
       const k=v.length/3,d=Math.cos(a),e=Math.sin(a);
       v.push(x+d*w,y,z-e*w,x-d*w,y,z+e*w);
       col.push(...c,...c);
       return k;
     };
     for(let i=0;i<=12;i++){
       const u=i/12,plume=j<8&&i>7,l=r*(u*u+.22),b=plume?.03*Math.sin((i-7)*.6):j<8?.009:.028*(1-u);
       const k=strip(Math.sin(a)*l,h*u,Math.cos(a)*l,b,plume?[1,.84,.59]:j<8?[.69,.48,.2]:[.27,.42,.21]);
       if(i)ix.push(k-2,k-1,k,k,k-1,k+1);
     }
   }
   const geo=new T.BufferGeometry();geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
   return new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 }
 MQ.model('susuki',reed49);
 MQ.model('tracks49',()=>{
   const o=new T.Group();
   for(const [x,z,r] of [[0,.06,.16],[-.11,-.1,.066],[.01,-.15,.068],[.14,-.083,.062]]){
    const dot=new T.Mesh(new T.SphereGeometry(r,10,7),new T.MeshBasicMaterial({color:0xffdb72}));
    dot.position.set(x,.082,z);dot.scale.y=.32;o.add(dot);
   }return o;
 });

 const sprout=R.sc.getObjectByName('月芽');
 const home31=npc('yueya'),hide31=quest('moon_s09');
 // Three small occluders match the paper window, market stall and shrine.
 // Check the last rendered camera only on a nearby interaction query.
 const peek31=new T.Vector3(),ray31=new T.Ray(),hit31=new T.Vector3();
 const cover31=[
   [-24.98,-23.2,75.81,76.02,zone.ground(-22,78)-.355,4.22],
   [-7.58,-3.52,42.08,44.49,zone.ground(-5.55,43.3),3.23],
   [-86.72,-84.38,-42.67,-41.52,zone.ground(-85.55,-41.9),2.67]
 ].map(([l,r,n,s,y,h])=>new T.Box3(new T.Vector3(l,y,n),new T.Vector3(r,y+h,s)));
 hide31.steps.forEach((st,i)=>{
  st.inView=()=>{
   const cam=R.cam;
   if(!cam||!sprout||sprout.userData.hiding!==i)return false;
   peek31.copy(sprout.position);peek31.y+=.63*sprout.scale.y;
   ray31.origin.copy(cam.position);ray31.direction.subVectors(peek31,cam.position).normalize();
   if(ray31.intersectBox(cover31[i],hit31)&&hit31.distanceToSquared(cam.position)<peek31.distanceToSquared(cam.position))return false;
   peek31.project(cam);
   return Math.abs(peek31.x)<.94&&Math.abs(peek31.y)<.91&&Math.abs(peek31.z)<1;
  };
 });
 const nearby48=window.moonStory48({T,R,MQ,player,stop,sound48,play,night49});
 const update=zone.update;
 zone.update=(t,dt,cam,r)=>{
  hunt32.update(t,dt,cam);trail47();night49.insects(t);
  zone.stepGrass32(t,player.pos.x-3000,player.pos.y,walking()&&(player.flyCur||0)<.04&&player.seat<0&&!window.MZ_GLIDE&&!window.moonBusy29);
  update(t,dt,cam,r);nearby48(t,cam);cast49(t);lake31();
  const h=state('moon_s09');
  if(sprout){
   const step=h&&!h.done&&hide31.steps[h.s];
   const [x,z]=step?step.at:home31;
   sprout.userData.hiding=step?h.s:-1;
   sprout.scale.setScalar(step?.76:1);
   sprout.rotation.y+=(step?(h.s===2?-2.48:Math.PI-.58):0);
   sprout.position.set(x-3000,zone.ground(x-3000,z)+(step?.09+.04*Math.sin(2*t):.5+.16*Math.sin(t*1.2)),z);
  }

  if(prop&&equipped==='moon_s09')prop.position.y=1.94+.05*Math.sin(t*1.8);
 };
 function sync(){
  const hill=!!R.k,id=tracked(),q=quest(id);
  book.hidden=true;
  if(R.k!=='moon')endShow54?.();
  if(!hill){carry.visible=false;return}
  if(nature&&R.k==='moon'&&!false&&!live&&!window.moonBusy29&&!R.film33&&!getItems().moonComplete50&&!document.querySelector('#sheet.open,#paper.open')&&!window.MZ_HOLD){
    // The gate is a prologue. Direct entry and older saves may not have it.
    if(complete54()){
      getItems().moonComplete50=true;MQ.grants59();save();celebrate50(false);
    }
  }

  if(R.k==='moon'&&!false&&getItems().moonComplete50&&!endShow54)MQ.ensureErrand58?.();
  const shadow=state('moon_shadow'),festival=state('moon_s10');
  api.festival(!!festival&&festival.s>=3);
  // Prizes live in the journal. Only put current story objects into the world.
  models.MoonLantern.visible=false;
  models.MoonFish.visible=false;
  models.Mochi.castShadow=!!shadow&&shadow.s>=10;
 }
 setInterval(sync,500);sync();
};
