// Local hills only. All hit areas and illustrations share the same 600 × 400 space.
window.moonHands31=function({s,st,el,btn,play,mute,B,night49}){
 const {box,msg,reply,finish,later}=s,canvas=el('canvas','',box);
 const card=box.closest('article');
 card.classList.add('studio31');
 card.style.width='min(660px,100%)';
 canvas.width=1080;canvas.height=720;
 canvas.style.cssText='display:block;width:min(100%,max(300px,75dvh));border-radius:16px;touch-action:none;cursor:grab;box-shadow:0 0 0 1px #ffdca14d,0 10px 28px #0c10254d';
 canvas.setAttribute('aria-label',st.label);
 const row=el('div','choices',box),g=canvas.getContext('2d'),P=Math.PI,D=2*P;
 g.scale(1.8,1.8);
 const {sin,cos,hypot,atan2,abs,min,max}=Math;
 let seed=129,done=false,drag=null,active=null;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const grad=(g,...v)=>{v.forEach((c,i)=>g.addColorStop(i/(v.length-1),c));return g};
 const linear=(x,y,a,b,...v)=>grad(g.createLinearGradient(x,y,a,b),...v);
 const glow=(x,y,r,...v)=>grad(g.createRadialGradient(x,y,0,x,y,r),...v);
 function circle(x,y,r,c,h=r,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,rot,0,D);g.fill()}
 function ring(x,y,r,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,D);g.stroke()}
 function path(d,c,w=0){const p=new Path2D(d);if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
 function text(t,x,y,n=19,c='#ffedbf'){g.fillStyle=c;g.font='600 '+n+'px "Microsoft JhengHei",sans-serif';g.textAlign='center';g.fillText(t,x,y)}
 function local(x,y,a,f){g.save();g.translate(x,y);g.rotate(a);f();g.restore()}
 const bg=c=>{seed=991;g.fillStyle=c;g.fillRect(0,0,600,400)};
 const line=(a,b,x,y,c,w=1)=>path('M'+a+' '+b+'L'+x+' '+y,c,w);
 function star(x,y,n,c='#fff1c3'){
  circle(x,y,n*2.8,glow(x,y,n*2.8,c+'88',c+'00'));
  local(x,y,0,()=>{g.scale(n,n);path('M0 -1.4Q.13 -.12 1 0Q.13 .1 0 1.4Q-.12 .12 -1 0Q-.12 -.1 0 -1.4',c)})
 }
 function sky(x=488,y=87){
  bg(linear(0,0,0,400,'#101630','#2d477b','#a57291','#f0aa82'));
  circle(x,y,136,glow(x,y,136,'#fffbeebb','#ffc89b00'));circle(x,y,42,'#ffeed1');
  for(let i=0;i<92;i++)circle(rand()*600,rand()*315,.5+rand()*1.4,'#ffedc4ae');
  for(let i=0;i<3;i++){
    const b=269+i*44;
    path('M0 410L0 '+b+'Q98 '+(b-94)+' 208 '+b+'T390 '+b+'Q486 '+(b-100)+' 608 '+b+'V410Z',['#565487','#333e68','#1b2b51'][i]);
  }
  for(let i=0;i<39;i++)circle(rand()*600,316+rand()*82,rand()*2+1,'#ffdda1');
 }
 const xy=e=>{const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*600/b.width,(e.clientY-b.top)*400/b.height]};
 const say=t=>reply.textContent=t;
 const win=t=>{done=true;canvas.style.cursor='default';finish(t)};
 let down=()=>{},move=()=>{},up=()=>{},paint=()=>{},cancel=()=>{};
 canvas.onpointerdown=e=>{
  if(done||active!==null)return;
  e.preventDefault();active=e.pointerId;canvas.setPointerCapture(active);canvas.style.cursor='grabbing';
  down(...xy(e));paint();
 };
 canvas.onpointermove=e=>{if(!done&&e.pointerId===active){move(...xy(e));paint()}};
 canvas.onpointerup=e=>{
  if(active!==e.pointerId)return;active=null;canvas.style.cursor='grab';
  if(!done)up(...xy(e));drag=null;paint();
 };
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(active===e.pointerId){active=null;drag=null;cancel();paint()}};
 const k=st.game;
 if(k==='starDial'||k==='stars'){
  const tracing=k==='stars',points=[[-111,37],[-64,32],[-24,2],[12,-1],[29,-51],[99,-55],[83,14]];
  let outer=1.91,inner=-1.36,linked=0;
  const delta=a=>atan2(sin(a),cos(a));
  const trace=(a,goal,n)=>{
    local(300,200,a,()=>{
     const p=points.slice(0,n),col=goal?'#ffcf77':'#c6f7ff';
     g.setLineDash(goal?[3,6]:[]);
     for(let i=1;i<n;i++)line(...p[i-1],...p[i],col,goal?1.9:2.7);
     if(n===7)line(...p[6],...p[3],col,2);
     g.setLineDash([]);
     for(let i=0;i<n;i++){const [x,y]=p[i];if(goal)ring(x,y,10,col,1.5);else star(x,y,i===0?11:8,col)}
    });
  };
  if(tracing){
   points.forEach(p=>{p[0]*=1.92;p[1]*=2.28});
   msg.textContent='從最亮的星起筆，沿著淡金星圖畫出北斗七星。';
   say('從斗柄到斗口，最後回到第四顆星。');
   const order=[0,1,2,3,4,5,6,3];
   let cursor=null;
   paint=()=>{
    sky(535,303);trace(0,true,7);trace(0,false,min(7,linked));
    if(!linked)star(300+points[0][0],200+points[0][1],17);
    if(cursor&&linked&&linked<8){const p=points[order[linked-1]];line(p[0]+300,p[1]+200,...cursor,'#fff6c299',2)}
   };
   down=move=(x,y)=>{
    cursor=[x,y];const a=points[order[linked]];
    if(a&&hypot(x-300-a[0],y-200-a[1])<29){play(['C','D','E','G','A'][linked%5]);linked++;if(linked===8)win('星光首尾相接，斗柄又指向了月崖。')}
   };
   cancel=up=()=>cursor=null;
  }else{
   const stops=['月崖','影岩','星台','鏡湖','茶亭','花坡','鈴林','螢谷'];
   const pages=[
     ['初夜','滿月在茶亭正對面。從滿月順時針數兩格，就是斗柄指的地方。',0,2],
     ['提燈的那晚','滿月離花坡、螢谷各一格。斗柄從滿月的正對面，再逆時針數一格。',6,1]
   ];
   const unit=P/4,idx=a=>(Math.round(a/unit)%8+8)%8;
   let page=0;
   outer=unit*3;inner=unit*5;
   const guide=el('div','',box);box.insertBefore(guide,canvas);
   card.classList.add('dial47');
   el('style','',card,`
    #moonPanel .dial47 .box{gap:7px}
    #moonPanel .dial47 canvas{width:min(100%,max(305px,65dvh))!important}
    #moonPanel .dial47 .reply{font-size:14px;margin:6px 0 0}
    #moonPanel .dial47 .choices{max-width:450px}
    #moonPanel .dial47 p:first-of-type{margin-bottom:5px}
    #moonPanel .dial47 .choices button{white-space:nowrap;font-size:14px}
    @media(max-height:610px){#moonPanel .dial47{padding:10px 18px}#moonPanel .dial47 header{display:none}#moonPanel .dial47 h2{font-size:17px}}`);
   const update=()=>{
     guide.textContent='第 '+(page+1)+' 頁　·　'+pages[page][0];
     guide.style.cssText='color:#ffd782;font-size:14px;letter-spacing:.12em';
     msg.textContent=pages[page][1];
   };
   const turn=r=>{if(done)return;if(r)outer=(idx(outer)+1)*unit;else inner=(idx(inner)+1)*unit;play('G');paint()};
   const moonTurn=btn(row,'',()=>turn(true)),handleTurn=btn(row,'',()=>turn(false));
   btn(row,'核對筆記',()=>{
     if(done)return;
     const [,,a,b]=pages[page];
     if(idx(outer)!==a||idx(inner)!==b){
       play('C');
       if(idx(outer)!==a)say(page?'看花坡和螢谷旁邊，哪個地點同時挨著它們？':'先從茶亭穿過圓心，看另一端是哪裡。');
       else say(page?'滿月對了。先找它正對面的地點，再往時鐘指針的反方向退一格。':'滿月對了。從它右邊的地點開始數第一格。');
       return;
     }
     if(page===0){
       page++;play('E');update();paint();
       say('天還沒全黑，山路上沒人。再看第二頁。');return;
     }
     play('A');win('斗柄下方有一點燈火。就是這一頁！');paint();
   },'hot');
   update();say('拖外環轉滿月、拖內盤轉斗柄。也可點下方按鈕順時針轉一格。');
   paint=()=>{
     sky(-200,50);
     circle(300,200,147,glow(300,186,160,'#2e5272','#15233f','#080f2b'));
     for(const r of [147,141,112,107])ring(300,200,r,'#eed095',r===147?3:1);
     for(let i=0;i<87;i++){let a=rand()*D,r=Math.sqrt(rand())*105;circle(300+r*sin(a),200+r*cos(a),.6+rand(),'#fffce7a6')}
     for(let i=0;i<8;i++){
       const a=i*unit,X=sin(a),Y=-cos(a);
       local(300,200,a,()=>{
         line(0,-148,0,-139,'#ffe5ae',3);
         for(let j=1;j<6;j++)local(0,0,j*unit/6,()=>line(0,-140,0,-135,'#eac885a0',1.5));
       });
       const x=300+205*X,y=200+172*Y;
       circle(x,y,43,'#10152fbc',20);
       const color=idx(outer)===i?'#ffd484':idx(inner)===i?'#91fffe':'#ffebcb';
       text(stops[i],x,y+8,23,color);
     }
     local(300,200,outer,()=>{
       for(let i=0;i<8;i++)local(0,0,i*unit,()=>{
         if(i){circle(0,-126,7,'#bac9ec');circle(i>4?-4:4,-126,6,'#13244a')}
         else{circle(0,-126,27,glow(0,-126,27,'#ffffd8ff','#ffd05d00'));circle(0,-126,12,'#fff2b9');ring(0,-126,15,'#ffd385',1.4)}
       });
     });
     const a=inner-P/2-atan2(37,-111);
     local(300,200,0,()=>{g.scale(.79,.79);g.translate(-300,-200);trace(a,false,7)});
     local(300,200,inner,()=>{
       path('M-8 -99 L0 -111 L8 -99 Z','#8bfffc');
       line(0,-89,0,-102,'#8bfffc',3);
     });
     moonTurn.textContent='滿月・'+stops[idx(outer)]+' ↻';handleTurn.textContent='斗柄・'+stops[idx(inner)]+' ↻';
     if(done)star(444,106,16,'#ffb35b');
   };
   down=(x,y)=>{const r=hypot(x-300,y-200);if(r>14&&r<162)drag={a:atan2(y-200,x-300),rim:r>109}};
   move=(x,y)=>{if(!drag)return;const a=atan2(y-200,x-300),d=delta(a-drag.a);drag.a=a;if(drag.rim)outer=delta(outer+d);else inner=delta(inner+d)};
   up=cancel=()=>{if(drag){outer=idx(outer)*unit;inner=idx(inner)*unit;play('G')}};
  }
 }

 if(k==='cook'){
   const dango=st.label.includes('糰子'),spots=[[213,256],[300,256],[387,256],[257,181],[343,181],[300,106]];
   const mid=[244,207],plum=[497,116],nori=[495,298];
   const angles=[-P/6,P/2,7*P/6],pressed=new Set();
   let stage=0,balls=0,wind=0;
   const ball=(x,y,r)=>{
    circle(x+4,y+r*.68,r,'#381b3273',r*.4);
    circle(x,y,r,glow(x-r*.35,y-r*.41,r*1.44,'#fffff9','#fff1ce','#d79876','#966151'));
   };
   const dish=(x,y,r)=>{
    circle(x+4,y+9,r+5,'#2a0e1d77');
    circle(x,y,r,linear(x,y-r,x,y+r,'#c5d9d8','#f5f1d6','#7bafb5'));
    ring(x,y,r-5,'#3e6282',3);ring(x,y,r-12,'#538894',1.7);
    for(let i=0;i<24;i++)local(x,y,i*D/24,()=>circle(0,r-9,1.5,'#b88c48'));
   };
   function rice(){
    local(...mid,0,()=>{
     const outline=new Path2D();
     for(let i=0;i<=100;i++){
      const a=i*D/100;
      let r=119+rand()*4;
      for(let n of pressed)r=Math.min(r,79/Math.max(.2,cos(a-angles[n]))+2*rand());
      outline.lineTo(r*cos(a),r*sin(a));
     }
     outline.closePath();g.fillStyle=glow(-21,-41,152,'#fffef7','#f8e7cc','#cf956c');g.fill(outline);
     g.save();g.clip(outline);
     for(let i=0;i<460;i++){
      const a=rand()*D,r=Math.sqrt(rand())*120;
      circle(r*cos(a),r*sin(a),6+rand()*4,i%3?'#fffcf0b0':'#f0d7bc83',3+rand()*2,a+rand());
     }
     g.restore();
     if(stage===0)circle(0,0,35,'#90604746');
     for(let j=0;j<3;j++)if(stage===1&&!pressed.has(j))local(0,0,angles[j],()=>{
       path('M109 -15 L92 0 L109 15M124 -15L107 0L124 15','#c67945',5);
     });
    });
   }
   function cookStatus(){
    if(dango){msg.textContent=stage===0?'在米粉碗裡繞圈揉麵，直到粉團光滑。':'把糰子從小碟拖到木托，先排底層，再往上堆。';say(stage===0?'手指或滑鼠按住繞兩圈。':'已擺好 '+balls+' 顆，總共六顆。');return}
    msg.textContent=['把右上碟子的梅子拖到白飯中央。','按住白飯邊緣，沿著三個方向往中心捏。','把海苔從小碟拖到飯糰下緣。'][stage];
    say(['梅子要包在正中央，才不會漏出來。','已捏好 '+pressed.size+' / 3 邊','最後用海苔包住底部。'][stage]);
   }
   paint=()=>{
    bg(linear(0,0,430,400,'#84422c','#bf7d50','#7a3b27'));
    for(let i=0;i<220;i++){let y=rand()*411;path('M-1 '+y+'q160 '+(rand()*16-8)+' 351 1t251 1','#52201329',.5+rand()*2)}
    for(let y of [63,189,315])line(0,y,600,y,'#592f28a1',2);
    if(dango){
      if(!stage){
       dish(300,197,163);ball(300,197,88+wind);
       for(let i=0;i<130-9*wind;i++){let a=i*3.8,r=100+rand()*24;circle(300+r*sin(a),197+r*cos(a),rand()*7,'#fff9de')}
       ring(300,197,133,'#875a2a44',7);g.beginPath();g.arc(300,197,133,-P/2,-P/2+wind/2);g.strokeStyle='#e39a45';g.lineWidth=7;g.stroke();
      }else{
       path('M121 265H473L446 332H138Z','#5f271f');path('M118 265H476V287H118Z','#f6c68b');
       line(131,294,457,294,'#cc904a',3);
       spots.forEach(([x,y],i)=>{if(i<balls)ball(x,y-23,43);else if(!done&&i< (balls<3?3:balls<5?5:6))ring(x,y-23,41,'#fff6cfad',2)});
       dish(530,315,60);if(!done)ball(...(drag?[drag.x,drag.y]:[530,315]),43);
      }
      return;
    }
    dish(...mid,177);
    local(...mid,-.57,()=>{path('M-147 0Q-35 -158 153 0Q42 127 -147 0',linear(0,-90,0,96,'#5c8c5b','#235446','#427458'));line(-149,0,151,0,'#91b479',3)});
    dish(...plum,74);dish(...nori,74);rice();
    const here=drag?[drag.x,drag.y]:null;
    if(stage<2)local(...(stage?mid:here||plum),0,()=>{
      const r=31-pressed.size*8;
      circle(3,6,r,'#79213055');circle(0,0,r,glow(-8,-11,39,'#fd9a74','#bd3039','#661632'));
      for(let i=0;i<16;i++)circle((rand()-.5)*r,(rand()-.5)*r,2,'#ffeeac72');
    });
    local(...(done?[244,248]:stage===2&&here||nori),stage===2&&(done||here)?0:-.16,()=>{
      g.fillStyle=linear(-47,0,47,0,'#183631','#396050','#172f30');g.fillRect(-46,-43,92,86);
      for(let i=0;i<210;i++){let x=rand()*86-43,y=rand()*78-39;line(x,y,x+3,y+1,'#acba8247',2)}
    });
   };
   down=(x,y)=>{
    if(dango){
     if(!stage&&hypot(x-300,y-197)<158)drag={angle:atan2(y-197,x-300)};
     if(stage&&hypot(x-530,y-315)<68)drag={x,y};
    }else if(stage===1){
     let a=atan2(y-mid[1],x-mid[0]),side=angles.findIndex(b=>cos(a-b)>.5),d=hypot(x-mid[0],y-mid[1]);
     if(side>=0&&d>70&&d<170)drag={side};
    }else{
     const [cx,cy]=stage===0?plum:nori;if(hypot(x-cx,y-cy)<69)drag={x,y};
    }
   };
   move=(x,y)=>{
    if(!drag)return;
    if(dango&&!stage){
      if(hypot(x-300,y-197)<32||hypot(x-300,y-197)>177)return;
      const a=atan2(y-197,x-300),d=a-drag.angle;wind+=min(.45,abs(atan2(sin(d),cos(d))));drag.angle=a;
      if(wind>=4*P){stage++;drag=null;play('E');cookStatus()}
    }else if(!dango&&stage===1){
     if(hypot(x-mid[0],y-mid[1])<65){pressed.add(drag.side);play('E');drag=null;if(pressed.size===3)stage=2;cookStatus()}
    }else Object.assign(drag,{x,y});
   };
   up=(x,y)=>{
    if(!drag)return;
    if(dango){
      if(!stage)return;
      const [a,b]=spots[balls];
      if(hypot(x-a,y-b+23)>56){say('由左往右排，讓糰子坐穩。');return}
      balls++;play('G');cookStatus();if(balls===6)win('六顆月見糰子，剛好疊成一座小山。');
    }else if(stage===0&&hypot(x-mid[0],y-mid[1])<49){stage++;play('D');cookStatus()}
    else if(stage===2&&hypot(x-244,y-253)<62){play('A');win('海苔還脆著，趁熱拿去給小銀吧。')}
    else if(stage!==1)say('再靠近一點才放手。');
   };
   cookStatus();
 }

 if(k==='flowers'){
   canvas.remove();row.remove();
   const stage=st.kind,florals=['月花','夜丁香','星雛菊'];
   card.classList.add('press47');
   card.style.width='min(810px,100%,max(480px,115dvh))';
   card.querySelector('header').textContent='兔 掌 櫃 的 花 冊　　'+(stage+1)+' ／ 3';
   msg.textContent='拖開上面的花，點一下藏在底下的花來比對。';
   el('style','',card,`
    #moonPanel .press47{background:linear-gradient(145deg,#473029,#281c22);padding:15px 18px}
    #moonPanel .press47 h2{font-size:19px;margin:2px 22px}
    #moonPanel .press47 p{margin:2px 0 7px;font-size:14px}
    #moonPanel .press47 .box{gap:9px}
    #moonPanel .press47 .meadow47{background:radial-gradient(ellipse,#75b28b29,transparent 68%,#081b2580),#174c41 url("${B}meadow47.png") center/cover;position:relative;width:100%;height:max(190px,min(65dvh,94dvh - 204px));overflow:hidden;border-radius:18px;box-shadow:inset 0 0 0 1px #f7cb7788,inset 1px 4px 20px #0c1225a8;isolation:isolate;touch-action:none;user-select:none;-webkit-touch-callout:none;cursor:grab}
    #moonPanel .press47 .bloom47{position:absolute;left:0;top:0;border:0;border-radius:50%;background:transparent;min-height:0;padding:0;pointer-events:none;line-height:0}
    #moonPanel .press47 .bloom47[aria-pressed=true] canvas{outline:2px solid #ffeba5;border-radius:50%;background:#ffe48a33}
    #moonPanel .press47 .bloom47.lift48 canvas{scale:1.15;translate:0 -6%;opacity:.82}
    #moonPanel .press47 .foot48{display:flex;align-items:center;gap:8px;text-align:left;justify-content:space-between}
    #moonPanel .press47 .foot48 button{font-size:13px;min-height:32px;padding:4px 10px;flex:none;background:transparent}
    #moonPanel .press47 .compare47{display:flex;align-items:center;justify-content:center;gap:13px;width:100%;color:#ffe1a2;font-size:14px}
    #moonPanel .compare47 span{width:clamp(48px,8dvh,76px);aspect-ratio:1;display:grid;place-items:center;border-radius:50%;border:1px solid #f2cc886b;box-shadow:inset 0 2px 8px #021316ab;background:#194038}
    #moonPanel .press47 canvas{width:100%;pointer-events:none;transition:scale .2s;display:block}
    #moonPanel .press47 .reply{margin:6px 0 0;min-height:1.6em}
    @media(max-width:610px) and (orientation:portrait){
      #moonPanel .press47 .meadow47{height:min(64dvh,94dvh - 216px)}
      #moonPanel .press47{padding:12px 9px}
      #moonPanel .press47 .compare47{gap:6px;font-size:13px}
      #moonPanel .press47 .compare47 button{font-size:14px;padding:6px 11px;min-width:68px}
    }
    @media(max-height:540px){#moonPanel .press47{padding:7px 10px}#moonPanel .press47>header,#moonPanel .press47>p:first-of-type{display:none}#moonPanel .press47 h2{font-size:15px}#moonPanel .press47 .meadow47{height:max(124px,94dvh - 152px)}#moonPanel .press47 .reply{font-size:12px}}
   `);
   const compare=el('div','compare47',box);
   el('b','',compare,'花樣');const sample=el('span','',compare);
   el('b','',compare,'手中');const pick=el('span','',compare,'？');
   const field=el('div','meadow47',box);
   const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
   // 15 individual source cells × 4 palettes. No duplicate ids within the same meadow.
   const target=stage*5+Math.floor(Math.random()*5);
   const ids=shuffle([target,...shuffle(Array.from({length:60},(_,i)=>i).filter(i=>i!==target)).slice(0,49)]);
   const atlas=new Image(),hues=[0,58,-69,142];
   let selected=null,held=null;
   const centers=['單顆花心','心形花斑','白條與花粉','星形花心','淚滴花斑'];
   const name=id=>florals[Math.floor(id%15/5)]+'・'+centers[id%5];
   function bloom(id,holder,mini){
     const f=id%15,c=f%5,r=Math.floor(f/5),hue=hues[Math.floor(id/15)];
     const x=[20,333,651,965,1287,1603],y=[9,322,629,944];
     const b=el('canvas','',holder);b.width=b.height=mini?120:180;
     // Alpha-test the diffuse fringe between atlas cells at sprite size only.
     const ctx=b.getContext('2d',{willReadFrequently:true});
     ctx.drawImage(atlas,x[c],y[r],x[c+1]-x[c],y[r+1]-y[r],0,0,b.width,b.height);
     const buf=ctx.getImageData(0,0,b.width,b.height);
     for(let i=3;i<buf.data.length;i+=4)buf.data[i]=(buf.data[i]-110)*2.25;
     ctx.putImageData(buf,0,0);
     b.style.filter='hue-rotate('+hue+'deg) drop-shadow(1px 3px 2px #001a2599)';
     b.style.width=mini?'100%':'94%';b.setAttribute('aria-hidden','true');
     return buf.data;
   }
   const confirm=btn(compare,'摘下來',()=>{
     if(selected===null||done)return;
     if(selected===target){
       play(['E','G','A'][stage]);held.animate?.([{scale:1},{scale:1.2},{scale:.35,opacity:0}],{duration:640,fill:'forwards'});
       win(['第一朵，想念。再找找下一朵。','第二朵，等待。還差最後一朵。','三朵齊了，回月光茶亭找兔掌櫃。'][stage]);return;
     }
     say(Math.floor(selected%15/5)!==stage?'花瓣的形狀不同。再數數看。':selected%5!==target%5?'花瓣很像，仔細看看花心和斑紋。':'花紋對了，再比一比顏色。');
     held.animate?.([{translate:'-3px'},{translate:'3px'},{translate:'0px'}],{duration:240});
   },'hot');confirm.disabled=true;
   say('正在翻開花冊……');
   // Hit-test the actual petal through the transparent corners of every layer.
   const stack=[],byTile=new Map(),foot=el('div','foot48',card);foot.append(reply);
   let gesture=null,side=0;
   const restore=btn(foot,'撥回原位',()=>{
     if(gesture||done)return;
     clearPick();stack.sort((a,b)=>a.depth-b.depth);
     for(const f of stack){f.x=f.homeX;f.y=f.homeY;f.tile.style.zIndex=f.depth+1;place(f);}
     restore.disabled=true;say('花叢恢復原來的樣子了。');
   });restore.disabled=true;
   function place(f){
     const d=side*f.scale;
     f.d=d;f.cx=d/2+f.x*(field.clientWidth-d);f.cy=d/2+f.y*(field.clientHeight-d);
     f.tile.style.width=f.tile.style.height=d+'px';
     f.tile.style.transform='translate('+(f.cx-d/2)+'px,'+(f.cy-d/2)+'px) rotate('+f.a+'rad)';
   }
   const clamp01=v=>min(1,max(0,v));
   function moveTo(f,x,y){
     f.x=clamp01((x-f.d/2)/(field.clientWidth-f.d));f.y=clamp01((y-f.d/2)/(field.clientHeight-f.d));place(f);
   }
   function hit(x,y){
     for(let j=stack.length-1;j>=0;j--){
       const f=stack[j],u=(x-f.cx)/f.d,v=(y-f.cy)/f.d;
       const a=Math.floor(120*(.5+u*cos(f.a)+v*sin(f.a))),b=Math.floor(120*(.5+v*cos(f.a)-u*sin(f.a)));
       if(a>=0&&a<120&&b>=0&&b<120&&f.pixels[(b*120+a)*4+3]>65)return f;
     }
   }
   function clearPick(){
     held?.setAttribute('aria-pressed','false');held=null;selected=null;pick.textContent='？';confirm.disabled=true;
   }
   function examine(f){
     if(done||!f)return;
     clearPick();
     if(hit(f.cx,f.cy)!==f){say('花心還被遮住了，先把上面的花拖開。');return;}
     held=f.tile;selected=f.id;held.setAttribute('aria-pressed','true');pick.replaceChildren();bloom(f.id,pick,false);
     confirm.disabled=false;say('比一比花瓣、花心和顏色。');
   }
   function raise(f){
     clearPick();stack.splice(stack.indexOf(f),1);stack.push(f);
     stack.forEach((o,i)=>o.tile.style.zIndex=i+1);restore.disabled=false;
   }
   field.onpointerdown=e=>{
     if(done||gesture||e.button!==0)return;
     e.preventDefault();
     const box=field.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top,f=hit(x,y);
     if(!f)return;
     gesture={p:e.pointerId,f,x:e.clientX,y:e.clientY,cx:f.cx,cy:f.cy,moved:false};
     field.setPointerCapture(e.pointerId);
   };
   field.onpointermove=e=>{
     const g=gesture;if(!g||e.pointerId!==g.p||done)return;
     const dx=e.clientX-g.x,dy=e.clientY-g.y;
     if(!g.moved){
       if(hypot(dx,dy)<6)return;
       g.moved=true;raise(g.f);g.f.tile.classList.add('lift48');field.style.cursor='grabbing';
       say('放到旁邊，就能看清底下的花。');
     }
     moveTo(g.f,g.cx+dx,g.cy+dy);
   };
   field.onpointerup=field.onlostpointercapture=field.onpointercancel=e=>{
     const g=gesture;if(!g||g.p!==e.pointerId)return;
     gesture=null;g.f.tile.classList.remove('lift48');field.style.cursor='grab';
     if(e.type==='pointerup'&&!g.moved)examine(g.f);
     else if(g.moved)say('點一下露出的花，就能拿來比對。');
   };
   field.onkeydown=e=>{
     const f=byTile.get(e.target),delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
     if(!f||!delta||done||gesture)return;
     e.preventDefault();e.stopPropagation();if(hit(f.cx,f.cy)!==f)return;
     raise(f);moveTo(f,f.cx+delta[0]*side*.56,f.cy+delta[1]*side*.56);
   };
   function size(){
     const w=field.clientWidth,h=field.clientHeight;
     side=min(Math.sqrt(w*h/21),w*.32,h*.43);
     stack.forEach(place);
   }
   // A loose scatter plus irregular clusters. The specimen starts below one, two,
   // then three other blooms. Nearby lookalikes also occur on the lower layers.
   function arrange(){
     size();
     const w=field.clientWidth,h=field.clientHeight;
     const pos=[],random=()=>Math.random(),cover=stage+1;
     const near=(p,r,a)=>[p[0]+cos(a)*side*r,p[1]+sin(a)*side*r];
     const base=[(.27+.46*random())*w,(.24+.52*random())*h];
     const buried=shuffle(ids.filter(id=>id!==target));
     const top=buried.splice(0,cover);
     const list=shuffle([target,...buried.splice(0,14)]).concat(buried);
     function put(f,p){
       f.depth=stack.length;stack.push(f);f.tile.style.zIndex=f.depth+1;
       place(f);moveTo(f,...p);f.homeX=f.x;f.homeY=f.y;pos.push([f.cx,f.cy]);
     }
     for(const id of list){
       const f=stackMap.get(id);
       if(id===target){put(f,base);continue;}
       let best,score=-Infinity;
       // Best-of-five sampling avoids a regular grid, without huge empty areas.
       const pad=side*f.scale*.5;
       for(let j=0;j<5;j++){
         let p=[pad+random()*(w-2*pad),pad+random()*(h-2*pad)];
         let d=min(hypot(p[0]-base[0],p[1]-base[1])-.08*side,...pos.map(([x,y])=>hypot(x-p[0],y-p[1])));
         if(d>score){score=d;best=p;}
       }
       put(f,best);
     }
     const a=random()*D;
     for(const [i,id] of top.entries())put(stackMap.get(id),near(base,.14+.06*random(),a+i*D/cover));
     const ob=new ResizeObserver(size);ob.observe(field);
     s.cleanup=()=>ob.disconnect();
   }
   const stackMap=new Map();
   atlas.onload=()=>{
     if(!card.isConnected)return;
     sample.setAttribute('aria-label','花樣 '+name(target));bloom(target,sample,false);
     for(const [j,id] of ids.entries()){
       const tile=btn(field,'',()=>examine(byTile.get(tile)),'bloom47');
       tile.setAttribute('aria-label','第 '+(j+1)+' 朵 '+name(id));tile.setAttribute('aria-pressed','false');
       const pixels=bloom(id,tile,true);
       const f={id,tile,pixels,scale:.83+Math.random()*.35,a:(Math.random()-.5)*1.35};
       byTile.set(tile,f);stackMap.set(id,f);
     }
     arrange();
     say(['找五瓣月花，記得翻翻底層。','找四瓣夜丁香，留意花斑。','找星雛菊，仔細看花心。'][stage]);
   };
   const src=B+'blooms47.png';
   atlas.onerror=()=>{say('花冊沒有載入，請重新打開。')};atlas.src=src;
   return;
 }
 if(k==='tune'){
  const tones=[698,784,880,988,1047,1175,1319,1397];
  const hues=['#fa9c96','#9cdfd8','#f3b982','#cfafea','#ef98bc','#7fb9ed','#a4d38c','#ffe396'];
  const sets=[4,6,8].map((n,j)=>{
   const p=[Math.floor(Math.random()*5)];
   for(let h=1;h<n;h++){const a=p[h-1];let b=a;while(b===a)b=Math.floor(Math.random()*8);p.push(b)}
   return p;
  });
  let sway=0,round=0,heard=false,playing=false,guess=[],light=-1,pulse=0;
  const listen=btn(row,'聽風聲',start,'hot'),reset=btn(row,'重敲',()=>{if(!playing){guess=[];say('再試一次。');paint()}});
  const ringNote=i=>night49.glass(tones[i],.102,(i-3.5)*.152);
  s.loop(t=>{if(t-sway>40){sway=t;paint()}});
  function flash(i){
   ringNote(i);light=i;const id=++pulse;paint();
   later(()=>{if(pulse===id){light=-1;paint()}},315);
  }
  function start(){
    if(playing||done)return;
    playing=true;heard=false;guess=[];listen.disabled=reset.disabled=true;
    say('第 '+(round+1)+' 段　·　先聽完整段，再憑記憶敲回來。');
    sets[round].forEach((i,j)=>later(()=>flash(i),j*540+140));
    later(()=>{playing=false;heard=true;listen.disabled=reset.disabled=false;listen.textContent='重聽';say('換你了。');paint()},sets[round].length*540+170);
  }
  paint=()=>{
   sky(502,87);
   path('M0 19Q300 39 600 19','#1d1631',18);path('M0 16Q300 36 600 16','#e7b988',3);
   for(let i=0;i<8;i++){
    const x=48+i*72,y=106+sin(i*.66)*31+i*4,c=hues[i],lit=light===i;
    local(x,26,.033*sin(.0021*sway+i*1.41)+.016*sin(.0033*sway+i)+(lit?-.079:0),()=>{
     if(lit)circle(0,y,98,glow(0,y,98,'#fffdccea','#ffc46b00'));
     line(0,0,0,y+107,'#f5d19d',2.1);
     circle(0,y-34,7,'#edbe87');
     local(0,y,0,()=>{
      path('M-32 24Q-28 17 -27 -6 C-26 -45 26 -45 27 -6Q28 17 32 24Z',linear(-28,0,28,0,c+'99',lit?'#fffde4':'#fbf5f4',c));
      path('M-32 24Q-28 17 -27 -6 C-26 -45 26 -45 27 -6Q28 17 32 24Z','#ffecce',1.75);
      circle(0,24,32,'#534462',6);circle(0,28,7,'#ecb276');circle(-13,-13,4,'#fffbed',10,.56);
      for(let j=0;j<5;j++)circle(7*sin(D*j/5),7*cos(D*j/5),3.8,c,6,-D*j/5);
      path('M-11 52L12 48L10 126L-12 131Z',linear(-9,53,9,123,'#fff9df',c));
      for(let j=0;j<3;j++)circle(0,69+j*15,2.6,'#664664');
     });
    });
   }
   const n=sets[round].length;
   for(let i=0;i<n;i++)circle(300+(i-(n-1)/2)*27,358,7,i<guess.length?'#ffd690':'#ffecb740');
  };
  msg.textContent='風鈴廊的三段回聲　·　八枚風鈴，由左至右漸高。';
  say('可以先試音。準備好了，按「聽風聲」。');
  down=(x,y)=>{
    const i=Math.floor((x-12)/72);
    if(i<0||i>=8||playing||y<37||y>313)return;
    flash(i);
    if(!heard)return;
    guess.push(i);
    if(guess.length!==sets[round].length)return;
    if(guess.some((v,j)=>v!==sets[round][j])){
     guess=[];say('這段和風聲不同。可以重聽，或再敲一次。');return;
    }
    if(round===2){win('三段回聲合在了一起。風鈴又和當年一樣了。');return}
    round++;guess=[];heard=false;listen.textContent='聽下一段';say('這一段合上了。下一段有 '+sets[round].length+' 聲。');
  };
 }
 paint();
};
