/* 小潘看真假的動畫（主委 1/2 06:40「鑑定時給我可愛有趣的動畫特效」）。
   會眨眼的放大鏡湊過來東看西看、憋一口氣，再揭曉：真品＝東西跳起來、金光和彩紙、蓋「真品」章；仿作＝「噗～」漏氣、冒煙、蓋「仿作」章。
   答案和存檔在按下去的時候就定了，這裡只負責演。點畫面可以跳過。show({pic,name,real,tone}) 演完（約 4 秒）才回來。 */
const CSS=`
#apFx{position:fixed;inset:0;z-index:200002;overflow:hidden;background:radial-gradient(circle at 50% 44%,#fff3d0 0,#f1c987 34%,#9a5b34 78%,#6b3a26 100%);font-family:"LXGW WenKai TC","Noto Serif TC",serif;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#apFx *{position:absolute;pointer-events:none}
#apFx .st{left:50%;top:44%;width:0;height:0}
#apFx .rays{width:170vmax;height:170vmax;left:-85vmax;top:-85vmax;border-radius:50%;opacity:0;background:repeating-conic-gradient(#fff6c8 0 9deg,#ffd45e 9deg 18deg);-webkit-mask:radial-gradient(circle,#000 10%,transparent 62%);mask:radial-gradient(circle,#000 10%,transparent 62%)}
#apFx .mat{width:250px;height:74px;left:-125px;top:62px;border-radius:50%;background:radial-gradient(ellipse,#b8323a 55%,#8e1f2b 72%);box-shadow:0 10px 0 #6d1420,0 18px 22px #4a140c66;border:3px solid #f4c66a;box-sizing:border-box}
#apFx .it{width:168px;height:168px;left:-84px;top:-72px;transform-origin:50% 92%}
#apFx .it img,#apFx .gl img{width:100%;height:100%;left:0;top:0;object-fit:contain;filter:drop-shadow(0 5px 4px #5a2a1466)}
#apFx .mg{width:0;height:0;will-change:transform}
#apFx .gl{width:118px;height:118px;left:-59px;top:-59px;border-radius:50%;overflow:hidden;background:#fdf1d6;box-shadow:inset 0 0 0 1px #fff}
#apFx .gl .big{width:286px;height:286px;will-change:transform}
#apFx .mg svg{width:230px;height:270px;left:-92px;top:-122px;overflow:visible}
#apFx .say{left:-120px;width:240px;top:-206px;text-align:center}
#apFx .say b{position:relative;display:inline-block;padding:8px 18px;border-radius:22px;background:#fffdf4;color:#5b3422;font-size:23px;font-weight:900;border:3px solid #7b4a30;box-shadow:0 4px 0 #7b4a3055}
#apFx .stamp{left:-96px;top:-58px;width:192px;text-align:center;opacity:0}
#apFx .stamp b{position:relative;display:inline-block;padding:4px 18px 8px;font-size:60px;line-height:1.1;font-weight:900;letter-spacing:.08em;border-radius:14px;border:6px solid currentColor;background:#fff9e8ee}
#apFx .nm{left:-160px;width:320px;top:150px;text-align:center;font-size:24px;font-weight:900;color:#fff6dc;text-shadow:0 2px 3px #4a1f12,0 0 6px #4a1f12}
#apFx .tip{left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 26px);text-align:center;font-size:15px;color:#ffeccb;opacity:.85}
@keyframes apTurn{to{transform:rotate(360deg)}}`;
const add=(cls,into,html='')=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;into.append(d);return d};
export function show({pic,name='',real,tone=()=>{}}){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return Promise.resolve();
 document.getElementById('apFx')?.remove();
 return new Promise(done=>{
  const style=document.createElement('style');style.textContent=CSS;
  const fx=document.createElement('div');fx.id='apFx';fx.setAttribute('role','status');fx.setAttribute('aria-label','小潘正在看真假');fx.append(style);document.body.append(fx);
  const st=add('st',fx),rays=add('rays',st),mat=add('mat',st),it=add('it',st);
  const im=document.createElement('img');im.src=pic;im.alt='';it.append(im);
  const back=add('st',fx),mg=add('mg',st),gl=add('gl',mg),big=document.createElement('img');big.src=pic;big.alt='';big.className='big';gl.append(big);
  /* 放大鏡：鏡框、木柄、頭上兩顆眼睛、兩坨腮紅 */
  mg.insertAdjacentHTML('beforeend',`<svg viewBox="-92 -122 230 270"><g stroke="#5b3422" stroke-width="4" stroke-linejoin="round">
   <path d="M42 46 L58 62" stroke-width="18" stroke="#5b3422"/><path d="M42 46 L58 62" stroke-width="10" stroke="#f4c66a"/>
   <rect x="52" y="-11" width="72" height="24" rx="12" transform="rotate(45 42 46) translate(18 46)" fill="#c0563a"/>
   <circle r="62" fill="none" stroke-width="15"/><circle r="62" fill="none" stroke="#f4c66a" stroke-width="8"/>
   <path d="M-40 -24 Q-30 -43 -9 -46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/></g>
   <g class="face"><g stroke="#5b3422" stroke-width="4"><circle cx="-25" cy="-74" r="22" fill="#fffdf6"/><circle cx="25" cy="-74" r="22" fill="#fffdf6"/></g>
    <g class="pu"><circle cx="-25" cy="-74" r="11" fill="#3b2418"/><circle cx="25" cy="-74" r="11" fill="#3b2418"/><circle cx="-29" cy="-78" r="4" fill="#fff"/><circle cx="21" cy="-78" r="4" fill="#fff"/></g>
    <g class="lid" fill="#f4c66a" stroke="#5b3422" stroke-width="4" opacity="0"><path d="M-47 -74 A22 22 0 0 1 -3 -74 Z"/><path d="M3 -74 A22 22 0 0 1 47 -74 Z"/></g>
    <g class="joy" fill="none" stroke="#3b2418" stroke-width="6" stroke-linecap="round" opacity="0"><path d="M-36 -69 Q-25 -86 -14 -69"/><path d="M14 -69 Q25 -86 36 -69"/></g>
    <g class="meh" fill="none" stroke="#3b2418" stroke-width="6" stroke-linecap="round" opacity="0"><path d="M-35 -74 H-15"/><path d="M15 -74 H35"/></g>
    <g fill="#ff9a8a" opacity=".85"><ellipse cx="-50" cy="-52" rx="9" ry="6"/><ellipse cx="50" cy="-52" rx="9" ry="6"/></g></g></svg>`);
  const q=s=>mg.querySelector(s),pu=q('.pu'),lid=q('.lid'),eyes={pu,joy:q('.joy'),meh:q('.meh')};
  const mood=k=>{for(const n in eyes)eyes[n].setAttribute('opacity',n===k?1:0);lid.setAttribute('opacity',0)};
  const say=add('say',st);let sayN=0;
  const talk=t=>{say.innerHTML='<b></b>';const b=say.firstChild;b.textContent=t;b.animate([{transform:'scale(.2) rotate(-8deg)'},{transform:'scale(1.12) rotate(3deg)',offset:.6},{transform:'none'}],{duration:260,easing:'ease-out'})};
  const nm=add('nm',st);nm.textContent=name;const tip=add('tip',fx);tip.textContent='點一下跳過';
  const an=(el,k,o)=>el.animate(k,{fill:'both',easing:'ease-out',...o}),t3=(f,d,v=.05,k='triangle',w=0)=>{try{tone(f,d,v,k,w)}catch(e){}};
  an(fx,[{opacity:0},{opacity:1}],{duration:180});
  an(it,[{transform:'translateY(-190px) scale(.8,1.1)'},{transform:'scale(1.16,.82)',offset:.55},{transform:'scale(.95,1.07)',offset:.78},{transform:'none'}],{duration:520});t3(330,.08,.05,'sine',.24);
  /* 看哪裡：時間（秒）、鏡子的位置 */
  const way=[[0,190,-210],[.55,-40,-34],[1.0,-34,-28],[1.3,44,-12],[1.72,38,-4],[2.0,-6,38],[2.35,-10,34],[2.62,0,-6],[3.02,0,-4]],words=[[.6,'嗯……'],[1.32,'喔？'],[2.02,'嗯嗯嗯？'],[2.64,'！！！']];
  const SHOW=3.02,T0=performance.now();let raf=0,over=false,open=false,blink=.9;
  const at=t=>{let i=1;while(i<way.length-1&&way[i][0]<t)i++;const a=way[i-1],b=way[i],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),e=u*u*(3-2*u);return [a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e]};
  const lens=(x,y,r,s=1)=>{mg.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
   /* 鏡子裡放大 1.7 倍的同一個地方（鏡子歪了，裡面的東西不歪） */big.style.transform=`translate(${59-143-x*1.7}px,${59-143-(y-12)*1.7}px)`};
  const frame=now=>{if(over)return;const t=(now-T0)/1000;raf=requestAnimationFrame(frame);if(open)return;
   const [x,y]=at(t),hold=t>2.62;lens(x+(hold?Math.sin(t*70)*1.6:0),y+Math.sin(t*5)*3,Math.sin(t*3.1)*6,hold?1+(t-2.62)*.35:1);
   pu.setAttribute('transform',`translate(${Math.max(-6,Math.min(6,-x*.16))} ${5+Math.sin(t*9)*1.4})`);
   if(t>blink){lid.setAttribute('opacity',1);if(t>blink+.11){lid.setAttribute('opacity',0);blink+=hold?9:.62}}
   if(hold)it.style.rotate=Math.sin(t*64)*2.4+'deg';
   while(sayN<words.length&&t>words[sayN][0]){talk(words[sayN][1]);t3([392,494,587,784][sayN],.1,.05,'sine');sayN++}
   if(t>=SHOW)reveal()};
  lens(190,-210,0);raf=requestAnimationFrame(frame);
  const bits=(n,f)=>{for(let i=0;i<n;i++){const d=document.createElement('i');(f.back?back:st).append(d);f(d,i)}};
  function reveal(){open=true;it.style.rotate='';say.innerHTML='';tip.textContent='';mood(real?'joy':'meh');
   const stamp=add('stamp',st,'<b></b>');stamp.firstChild.textContent=real?'真品':'仿作';stamp.style.color=real?'#c8321f':'#71685c';
   an(mg,[{transform:mg.style.transform},{transform:`translate(${real?112:-104}px,${real?-126:-122}px) rotate(${real?14:-16}deg) scale(.82)`}],{duration:340});
   /* 眼睛離開東西以後，鏡片裡不留殘影 */an(big,[{opacity:1},{opacity:0}],{duration:200});
   if(real){
    an(mg,[{translate:'0 0'},{translate:'0 -22px'},{translate:'0 0'}],{duration:330,delay:380,iterations:4,easing:'ease-in-out'});
    rays.style.animation='apTurn 9s linear infinite';an(rays,[{opacity:0},{opacity:.95}],{duration:260});
    an(it,[{transform:'none'},{transform:'scale(1.25,.7)',offset:.14},{transform:'translateY(-66px) scale(.9,1.16) rotate(180deg)',transformOrigin:'50% 50%',offset:.44},{transform:'translateY(0) scale(1.2,.8) rotate(360deg)',offset:.72},{transform:'scale(1.1) rotate(360deg)'}],{duration:760});
    an(stamp,[{opacity:0,transform:'translateY(150px) rotate(-12deg) scale(3.2)'},{opacity:1,transform:'translateY(150px) rotate(-12deg) scale(.9)',offset:.7},{opacity:1,transform:'translateY(150px) rotate(-12deg) scale(1)'}],{duration:330,delay:640,easing:'ease-in'});
    nm.style.top='236px';
    bits(46,(d,i)=>{const a=i*2.4,r=110+Math.random()*190,c=['#ff6b6b','#ffd23f','#3fc1a3','#5aa9ff','#ff9ed2','#fff'][i%6],s=8+Math.random()*9;d.style.cssText=`left:0;top:0;width:${s}px;height:${i%3?s*.55:s}px;background:${c};border-radius:${i%3?'2px':'50%'}`;
     an(d,[{opacity:1,transform:'scale(.2)'},{opacity:1,transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-60}px) rotate(${a*200}deg)`,offset:.4},{opacity:0,transform:`translate(${Math.cos(a)*r*1.15}px,${Math.sin(a)*r+230}px) rotate(${a*420}deg)`}],{duration:1500+Math.random()*500,delay:120+Math.random()*120})});
    bits(9,(d,i)=>{const a=i*.7,s=22+i%3*12;d.style.cssText=`left:${-s/2}px;top:${-s/2}px;width:${s}px;height:${s}px;background:#fffbe0;clip-path:polygon(50% 0,59% 41%,100% 50%,59% 59%,50% 100%,41% 59%,0 50%,41% 41%)`;const x=Math.cos(a)*(104+i%2*34),y=Math.sin(a)*(92+i%2*30);
     an(d,[{transform:`translate(${x}px,${y}px) scale(0)`},{transform:`translate(${x}px,${y}px) scale(1.2) rotate(60deg)`},{transform:`translate(${x}px,${y}px) scale(0) rotate(120deg)`}],{duration:620,delay:360+i*95,iterations:2})});
    [784,988,1175,1568].forEach((f,i)=>t3(f,.18,.055,'triangle',i*.085));t3(150,.14,.12,'sine',.87)}
   else{
    /* 漏氣：先鼓起來，再噗一聲扁掉、左右亂晃，最後趴著 */
    an(it,[{transform:'none'},{transform:'scale(1.3,1.24)',offset:.2},{transform:'scale(1.34,.42) rotate(-5deg)',offset:.34},{transform:'scale(.84,.82) rotate(9deg)',offset:.48},{transform:'scale(1.16,.58) rotate(-7deg)',offset:.62},{transform:'scale(.96,.78) rotate(4deg)',offset:.78},{transform:'scale(1.06,.7) rotate(-2deg)'}],{duration:1000});
    an(im,[{filter:'none'},{filter:'grayscale(.55) brightness(.94)'}],{duration:500,delay:300});
    an(fx,[{filter:'none'},{filter:'saturate(.72)'}],{duration:500,delay:250});
    an(mg,[{rotate:'0deg'},{rotate:'-9deg'},{rotate:'7deg'},{rotate:'0deg'}],{duration:620,delay:620});
    setTimeout(()=>{if(!over)talk('噗～')},230);
    bits(13,(d,i)=>{const s=26+i%4*13,k=i%2?1:-1,x=k*(50+Math.random()*96),y=-30-Math.random()*92;d.style.cssText=`left:${-s/2}px;top:${20-s/2}px;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle at 38% 34%,#fff,#e6dccb)`;
     an(d,[{opacity:0,transform:'scale(.1)'},{opacity:.95,transform:`translate(${x*.6}px,${y*.5}px) scale(1)`,offset:.3},{opacity:0,transform:`translate(${x}px,${y}px) scale(1.5)`}],{duration:900+i*35,delay:250+i*14})});
    bits(2,(d,i)=>{d.style.cssText=`left:${i?52:-66}px;top:${i?-58:-40}px;width:13px;height:18px;background:#8fd3f4;border:2.5px solid #4b8fb3;border-radius:60% 60% 50% 50%/80% 80% 45% 45%;box-sizing:content-box`;an(d,[{opacity:0,transform:'translateY(-8px) scale(.4)'},{opacity:1,transform:'none',offset:.3},{opacity:0,transform:'translateY(58px)'}],{duration:900,delay:760+i*190})});
    an(stamp,[{opacity:0,transform:'translateY(150px) rotate(9deg) scale(2.4)'},{opacity:1,transform:'translateY(150px) rotate(9deg) scale(.94)',offset:.7},{opacity:1,transform:'translateY(150px) rotate(9deg) scale(1)'}],{duration:320,delay:820,easing:'ease-in'});
    nm.style.top='236px';
    [420,360,300,230,160].forEach((f,i)=>t3(f,.09,.05,'sawtooth',.24+i*.07));t3(130,.12,.1,'sine',1.03)}
   setTimeout(end,real?2000:1900)}
  const end=()=>{if(over)return;over=true;cancelAnimationFrame(raf);clearTimeout(guard);fx.style.pointerEvents='none';const a=fx.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'});setTimeout(()=>{fx.remove();done()},190)};
  const guard=setTimeout(end,8000);fx.addEventListener('pointerup',e=>{e.stopPropagation();if(performance.now()-T0>350)end()});fx.addEventListener('click',e=>e.stopPropagation())})}
