/* 測試站專用：跳任務（主委 12/28 11:47「跳任務不要每次都要重新讀取…每個任務點都要可以選」）。
   清單照 lake.js 的 MAIN 自動排；一步裡面還分好幾段的，寫在 PARTS（沒寫的就是整步一個按鈕），所以步驟改順序這裡不用改。
   part＝這一步做到哪（存檔的 S.part），at＝站在哪裡（沒寫就站到任務點旁邊），第四個＝哪些小任務算做過了。 */
window.LakeJump=({hop,MAIN,SIDE,S,P,SEE,PAINT,SPOT,GATE,DOOR,EVP,today,ui})=>{
const $=id=>document.getElementById(id),PL6='一二三四五六'.split(''),paint=n=>Object.fromEntries(PAINT.slice(0,n).map(k=>[k,1])),st='洞';
const HELP=SIDE.map(q=>q.id).filter(k=>k!=='cl_s12');
const PARTS={
 hello:[['遇到小盞']],
 friends:[['認識石頭和松樹'],['木頭人　第 2 回合',{st:1}],['木頭人　第 3 回合',{st:2}],['抓小盞',{st:3,statue:1}],...PL6.map((c,i)=>['躲貓貓　第 '+(i+1)+' 次',{st:3,statue:1,hide:i}]),['問你要不要陪他玩',{st:3,statue:1,hide:3,tag:1}]],
 find0:[['畫閣找小盞（上河圖前）']],
 find:PL6.map((c,i)=>['找第'+c+'個人',{find:[...Array(i).keys()]}]),
 paint0:[['畫閣找小盞（找到六個人）']],
 paint:[['補顏色　從頭'],['補顏色　還剩三樣',{paint:paint(3)}],['補顏色　剩最後一樣',{paint:paint(5)}]],
 duck0:[['畫閣找小盞（顏色補完）']],
 duck:[['趕鴨子　第 1 批'],['趕鴨子　第 2 批',{duck:3}],['趕鴨子　第 3 批',{duck:6}]],
 sad:[['三個遊戲玩完，領屏風']],ask:[['塔前，梅花仙來求救']],four:[['午後，四個影子']],
 gate:[['跟小盞走，經過石頭和松樹',{},[-4,46.8]],['走到月洞門',{bye:1},P.友],['去茶亭找爺爺聊',{bye:1,gate:1},P.茶]],
 help:[['午後出發　幫大家的忙',()=>({night:1,sunsetAt:Date.now()}),P.友,()=>[]],['黃昏　幫大家的忙',()=>({night:1,sunsetAt:Date.now()-120000}),P.友,()=>[]],['夜遊　幫大家的忙',{night:1},P.友,()=>[]],['夜遊　剩兩件',{night:1},P.鐘,()=>HELP.slice(2)],['剩水上飄',{night:1},P.灣,()=>HELP.filter(k=>k!=='cl_s11')],['全部幫完',{night:1,helped:1},P.友,()=>HELP]],
 dawn:[['回茶亭，打勾勾',{night:1},[P.茶[0]-9,P.茶[1]+9],()=>HELP],['已說晚安，等明天',()=>({night:1,eve:today()}),P.茶,()=>HELP],['隔天早上',()=>({night:1,eve:today()-1}),P.友,()=>HELP]],
 miss:[['回茶亭，爺爺不見了',{},[P.茶[0]-9,P.茶[1]+9],()=>HELP]],
 cups:[['茶亭　看紙條'],['茶杯　找小盞・三杯',{note:1}],['茶杯　找小盞・四杯',{note:1,cup:1}],['茶杯　找小盞・五杯',{note:1,cup:2}],['茶杯　找小盞・六杯',{note:1,cup:3}],['茶杯　找小盞・七杯',{note:1,cup:4}]],
 stele:[['鐘樓　跟和尚說話'],['敲鐘　小盞敲、你跑',{bell:1}],['敲鐘　換你敲',{bell:1,tab:1}],['敲鐘　最後一個字',{bell:1,tab:2}]],
 wheels:[['轉經輪']],
 lamp:['茶壺','兔子','魚','鴨子','爺爺和小盞'].map((t,i)=>['照影子　'+(i+1)+' '+t,i?{sh:i}:{}]),
 plates:[['洞府　三塊石板'],['去抱石頭',{plate:1},P.友],...SEE.map((v,i)=>['陪石頭看風景　'+(i+1),{plate:1,stone:'手',see:i},v.s]),['把石頭放上石板',{plate:1,stone:'手',see:SEE.length},P.洞],['一起踩石板',{plate:1,stone:st,see:SEE.length,tip:1},P.洞],['進洞府拿圖',{plate:1,stone:st,see:SEE.length,tip:1,open:1},[DOOR[0]-3,DOOR[1]]]],
 view1:[['對風景　第 1 張圖']],view2:[['對風景　第 2 張圖']],view3:[['對風景　第 3 張圖']],
 top:[['塔頂見爺爺']],stroke:[['畫小盞的影子']],
 end2:[['渡口照水面、踩影子'],['小盞出門',{tag2:1},()=>GATE.kid]],
 mei:[['四姊妹吵架']],lan:[['問蘭花仙']],ju:[['問菊花仙']],
 bamboo:['敲竹子','搧風','看影子'].flatMap((t,i)=>[0,3,4,5].map(r=>['找竹仙　'+t+(r?'　第 '+(r+1)+' 回合':''),{zh:i*6+r,z6:1},[SPOT[i].c[0],SPOT[i].c[1]+5]])),
 last:[['山亭和好、合唱']],film:[['小盞晚上回來，接片尾《相伴》',{},()=>[GATE.kid[0]+.7,GATE.kid[1]-4.4]],['片尾《相伴》還沒看完',{home:1},()=>[GATE.kid[0]+.7,GATE.kid[1]-4.4]],
  /* 看「地圖完成」特效用的：看過的也能再看一次 */['12 個小任務都做完，接片尾和地圖完成',{},()=>[GATE.kid[0]+.7,GATE.kid[1]-4.4],()=>{const d=window.MZ_LIFEX?.LF?.();if(d)delete d.yhFin;return SIDE.map(q=>q.id)}]]};
const isle=[-12.6,-19.1];isle.exact=1;
const SP={cl_s02:[['從頭',{sit:0}],['數風鈴',{sit:1}],['跟著呼吸',{sit:2}]],cl_s03:[['從頭',{tea:0}],['倒三杯茶',{tea:.5},[59,-62.6]],['猜哪杯是小盞泡的',{tea:1},[59,-62.6]]],
 cl_s05:[['從頭',{lan5:0}],['剩最後一次',{lan5:4}]],cl_s10:[['從頭',{dragon:0,clue:null}],['看三個痕跡',{dragon:1,clue:[]}],['老漁翁拿出宣紙',{dragon:2,clue:null}],['搭船釣擬龍魚',{dragon:3,clue:null},P.灣]],
 cl_s11:[['從頭',{fly:0,ev:null}],['渡口水上飄',{fly:1,ev:[]},P.渡],['小島找證據',{fly:2,ev:[]},isle],['當面問老漁翁',{fly:3,ev:['石頭',...Object.keys(EVP)]},P.渡]]};
const Q=['','大任務一','大任務二','大任務三','片尾'],NAME=['','小盞的三個遊戲','梅蘭菊無竹','爺爺去哪了','相伴'];
const css=document.createElement('style');css.textContent=`
#lkHopTab{position:fixed;right:0;top:46%;z-index:60;writing-mode:vertical-rl;padding:13px 9px;border:1px solid #f1d79a;border-right:0;border-radius:12px 0 0 12px;background:#132c2ad9;color:#ffe9b0;font:600 15px/1 "Noto Serif TC",serif;letter-spacing:.14em;cursor:pointer;display:none;touch-action:manipulation}
body.lk #lkHopTab{display:block}body.hopping #lkHopTab{display:none}
#lkHop{position:fixed;inset:0;z-index:59;background:#1d2a27;opacity:0;pointer-events:none;transition:opacity .45s ease-in-out}#lkHop.on{opacity:1;pointer-events:auto}
#lkHopList{position:fixed;inset:0;z-index:61;background:#fbf4e2;color:#33291f;font-family:"Noto Serif TC","Songti TC",serif;overflow:auto;overscroll-behavior:contain;padding:0 14px calc(30px + env(safe-area-inset-bottom))}#lkHopList[hidden]{display:none}
#lkHopList header{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;background:#fbf4e2;padding:calc(10px + env(safe-area-inset-top)) 0 10px;margin:0;border-bottom:1px solid #d8c69a;z-index:1}#lkHopList header b{font-size:20px;color:#9a3f2e}
#lkHopList h4{margin:20px 0 8px;font-size:17px;color:#6d5126}#lkHopList h5{margin:12px 0 6px;font-size:15px;font-weight:600;color:#5a4c3a}#lkHopList .g{display:flex;flex-wrap:wrap;gap:8px}
#lkHopList button{font:inherit;font-size:16px;line-height:1.3;min-height:44px;padding:9px 14px;border-radius:10px;border:1px solid #c9b07a;background:#fffaf0;color:#33291f;text-align:left;cursor:pointer;touch-action:manipulation}#lkHopList button.now{background:#9a3f2e;color:#fff4dc;border-color:#9a3f2e}#lkHopList header button{text-align:center}`;document.head.append(css);
const tab=document.createElement('button');tab.id='lkHopTab';tab.type='button';tab.textContent='跳任務';const box=document.createElement('div');box.id='lkHopList';box.hidden=true;document.body.append(tab,box);
let todo=[];const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
/* 現在做到哪一段：這一步的每一段裡，跟存檔對得上、寫得最細的那一個 */
const same=(a,b)=>Array.isArray(a)?Array.isArray(b)&&a.length===b.length:a&&typeof a==='object'?b&&Object.keys(a).length===Object.keys(b).length:a===b,val=p=>typeof p==='function'?p():p||{};
const nowOf=l=>{
 if(l===PARTS.help){
  // 出發時間每秒都不同，直接對照天空和剩下的任務，不用存檔欄位的多寡判斷。
  const left=HELP.filter(k=>!S.side[k]),sky=MAIN[S.main].sky();
  if(!left.length)return 5;
  if(left.length===1&&left[0]==='cl_s11')return 4;
  if(sky<1.5)return sky<.8?0:1;
  return left.length===2?3:2
 }
 let b=0,n=-1;l.forEach(([,p],i)=>{const o=val(p),k=Object.keys(o);if(k.every(q=>same(o[q],S.part[q]))&&k.length>n){n=k.length;b=i}});return b};
function draw(){todo=[];let h='<header><b>跳任務</b><button type="button" data-x="1">關閉</button></header>',q=0;const btn=(t,o,on)=>{todo.push(o);return '<button type="button" data-n="'+(todo.length-1)+'"'+(on?' class="now"':'')+'>'+esc(t)+'</button>'};
 MAIN.forEach((m,i)=>{if(m.q!==q){h+=(q?'</div>':'')+'<h4>'+Q[m.q]+'　'+NAME[m.q]+'</h4><div class="g">';q=m.q}const l=PARTS[m.k]||[[m.name]],n=S.main===i?nowOf(l):-1;l.forEach(([t,p,at,dn],j)=>h+=btn(t,()=>({main:i,part:val(p),at/* 函式的留到進了雲湖才算：人在畫裡的時候問不到那裡的地面 */,done:dn?dn():null}),j===n))});
 h+='</div><h4>小任務</h4>';for(const s of SIDE)h+='<h5>'+esc(s.name)+'（'+esc(s.who)+'）'+(S.side[s.id]?'　做過了':'')+'</h5><div class="g">'+(SP[s.id]||[['開始']]).map(([t,p,at])=>btn(t,()=>({side:s.id,part:val(p),at}))).join('')+'</div>';box.innerHTML=h}
const open=()=>{draw();box.hidden=false;const n=box.querySelector('.now');n&&n.scrollIntoView({block:'center'})};
tab.onclick=open;ui.addEventListener('click',e=>{if(e.target.closest('button')?.dataset.a==='hop')open()});
box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x){box.hidden=true;return}const o=todo[+b.dataset.n]();box.hidden=true;document.body.classList.add('hopping');try{await hop(o)}finally{document.body.classList.remove('hopping')}});
return window.LakeJump.api={PARTS,SP,open,list:()=>{draw();return todo.map((f,i)=>({t:box.querySelector('[data-n="'+i+'"]').textContent,...f()}))}}};
