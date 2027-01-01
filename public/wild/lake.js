/* 雲湖跟主遊戲的連接（12/26 主委）：圖鑑多一頁「雲湖」（20 種魚、20 種昆蟲、40 種挖寶），在雲湖抓到、釣到、挖到的收進背包。
   名單在 three-maps/lakewild/data.js，兩邊共用。LX 是 index.html 給的工具箱（window.MZ_LIFEX）。只有測試站會載入。 */
(()=>{'use strict';
const LX=window.MZ_LIFEX,Y=window.YunhuWild;if(!LX||!Y||!LX.BUGDEX)return;const {T,HANDLERS,openSheet,toast,LF,GI,giAdd,FBY,BUG_BY,save}=LX;
const RN=Y.RN,star=r=>'★'.repeat(r)+'☆'.repeat(4-r);
/* ---------- 讓主遊戲認得這 40 種（背包、收購、送禮、炫耀、昆蟲園都用得到） ---------- */
LX.BUG_WHERE.yunhu='雲湖';LX.WN.y='雲湖';
const kind={fly:'fly',hover:'hover',trunk:'wall',stele:'wall',ring:'flat',rock:'flat',flower:'flat',water:'flat'};
for(const b of Y.bugs){BUG_BY[b.id]=[b.id,b.n,b.k==='fly'?'🦋':'🐞',0,b.r,'yunhu','',b.k==='fly'||b.k==='hover'?1:0,b.p,b.d,'yunhu'];LX.BUGK[b.id]=kind[b.k];LX.BUG_SZ[b.id]=b.s/2;LX.BUGSZ[b.id]=b.sz;LX.GINFO['bug:'+b.id]={n:b.n,ic:b.pic,cat:'bug',tags:b.r>=3?['rare']:[],d:b.d}}
for(const f of Y.fish){FBY[f.id]={id:f.id,n:f.n,w:'y',r:f.r,t:'',need:'',sz:f.sz,p:f.p,sh:f.sh,c:['#8aa','#fff','#567'],mk:'plain',d:f.d};LX.FMODEL[f.id]=1}
/* 江山竿：雲湖老漁翁《就差這一條》，拿傳說魚跟他換的。固定用第 13 格（12 是月櫻竿；沒有月櫻竿的版本那一格空著，不會出現在清單裡） */
const JS=13,R0=LX.L.RODS;if(R0&&!R0[JS]){const r=Y.rods.find(r=>r.js);R0[JS]={k:'f',n:r.n,hid:1,p:0,ctl:r.ctl,pow:r.pow,luck:r.luck,win:r.win,mk:Y.rodJS,d:'老漁翁的寶貝溪竿，竿身畫著青綠山水。在雲湖，稀有以上魚種的總機率增加 1 個百分點，江山鯤只有它釣得起來。'}}
/* 主委本來就能用所有釣竿，LF() 的 12 位預設值沒有第 13 格，不能拿它判斷主委是否領過。 */
const rodGet=()=>{const W=js(Y.KEY);if(!R0||!W||!W.rod||LX.boss()||LF().rods&(1<<JS))return;const me=js('mz.id')||'';if(W.who&&me&&W.who!==me)return;const d=LF();d.rods=(d.rods|0)|(1<<JS);d.eqF=JS+1;save();LX.profSave();toast('🎣 老漁翁把「江山竿」換給你了！已經換上了',3600)};
/* 魚的模型：第一次要拿在手上的時候才下載 */
const hold=LX.L.fishMeshOf;if(hold)LX.L.fishMeshOf=f=>{want(f&&f.id);return hold(f)};
const want=id=>{const f=Y.fishBy[id],G=LX.FGLB&&LX.FGLB();if(!f||!G||G[id])return;Y.model(T,f).then(m=>{G[id]=m}).catch(()=>{})};
setInterval(()=>{const G=LX.FGLB&&LX.FGLB();if(!G)return;for(const e of LF().inv)if(Y.fishBy[e[0]]&&!G[e[0]]){want(e[0]);break}},4000);
/* ---------- 收進背包 ---------- */
const js=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
function receive(){rodGet();const W=js(Y.KEY);if(!W||!W.q)return;const me=js('mz.id')||'';if(W.who&&me&&W.who!==me)return;const q=W.q,nb=(q.b||[]).length,nf=(q.f||[]).length,nd=(q.d||[]).length,use=q.en||q.cast||q.sh||Object.keys(q.net||{}).length||Object.keys(q.bait||{}).length;if(!nb&&!nf&&!nd&&!use&&!(q.gv||[]).length)return;
 /* 先把待收清單清空再收，重開也不會收兩次 */W.q={b:[],f:[],d:[],gv:[],net:{},bait:{},sh:0,en:0,cast:0};W.who=me||W.who;try{localStorage.setItem(Y.KEY,JSON.stringify(W))}catch(e){return}
 Y.afterReceive?.(W);
 const d=LF(),dx=LX.BUGDEX(),bag=LX.bag();let nLeg=0,fLeg=0,full=0;const nk=(q.f||[]).filter(x=>!x[3]).length;
 for(const [id,cm,at] of q.b||[]){const b=Y.bugBy[id];if(!b)continue;const e=dx[id]||(dx[id]=[0,at||Date.now()]);e[0]++;if(!(e[2]>=cm))e[2]=cm;giAdd('bug:'+id,1);if(b.r>=4)nLeg++}
 /* 本來就在背包裡、換給老漁翁的那條 */for(const [id,cm] of q.gv||[]){const i=d.inv.findIndex(e=>e[0]===id&&e[1]===cm);if(i>=0)d.inv.splice(i,1)}
 for(const [id,cm,at,back] of q.f||[]){const f=Y.fishBy[id];if(!f)continue;const e=d.fish[id]||(d.fish[id]=[0,0,at||Date.now()]);e[0]++;e[1]=Math.max(e[1],cm);/* 江山鯤自己跳回湖裡了、傳說魚換給老漁翁了：只記圖鑑，不進背包 */if(back){if(f.need&&e[0]===1)setTimeout(()=>toast('🎣 圖鑑登錄「'+f.n+'」！得到稱號「神之釣手」，每天可以多釣 5 條魚',5200),4600)}else if(d.inv.length<40)d.inv.push([id,cm]);else full++;const day=LX.fishDay();if(Math.floor(((at||0)+288e5)/864e5)===LX.today())day.n++;if(f.r>=4)fLeg++}
 /* 舊版仍有待收的雲湖物品時，按原代碼入袋，不轉成新物品。 */if(nd){const Q=d.yd||(d.yd={});for(const [id,at] of q.d){if(!LX.DIG_BY[id]||!(Y.digBy[id]||Y.oldDigIds?.includes(id)))continue;const e=Q[id]||(Q[id]=[0,at||Date.now()]);e[0]++;giAdd('dig:'+id,1);if(Math.floor(((at||0)+288e5)/864e5)===LX.today()){if(d.dgD!==LX.today()){d.dgD=LX.today();d.dgN=0}d.dgN=(d.dgN|0)+1}}}
 if(q.sh&&d.sh)d.sh.u=Math.max(0,(d.sh.u|0)-q.sh);
 for(const t in q.net||{}){const N=LX.NETD(),n=q.net[t]|0;if(+t===N.t)N.u=Math.max(0,N.u-n);else N.st[t]=Math.max(0,(N.st[t]|0)-n)}
 for(const i in q.bait||{}){
  const n=q.bait[i];if(!Number.isSafeInteger(n)||n<1)continue;
  if(Y.lures?.[i]){const use=Math.min(n,GI()[i]|0);if(use>0)giAdd(i,-use)}
  else if(/^[0-9]$/.test(i))d.bait[i]=Math.max(0,(d.bait[i]|0)-n);
 }
 if(q.en&&!LX.boss())bag.en=Math.max(0,(bag.en??100)-q.en);
 save();try{if(nb)LX.statInc('bugCatch',nb);if(nf)LX.statInc('lfFish',nf);if(nd)LX.statInc('digN',nd);if(q.cast)LX.statInc('lfCast',q.cast);if(nb){const D=LX.DAY3('bgR');D.n+=nb;LX.rankPost('bug',D.n)}if(nLeg){const D=LX.DAY3('bgL');D.n+=nLeg;LX.rankPost('bugL',D.n)}if(nf)LX.rankPost('fish',LX.fishDay().n);if(fLeg){const D=LX.DAY3('fsL');D.n+=fLeg;LX.rankPost('fishL',D.n)}save()}catch(e){console.warn('雲湖統計',e)}LX.profSave();
 if((nb||nk||nd)&&(!window.MZ_YH?.on||full))toast('從雲湖帶回來：'+[nb?'昆蟲 '+nb+' 隻':'',nk?'魚 '+nk+' 條':'',nd?'挖到的 '+nd+' 樣':''].filter(Boolean).join('、')+(full?'（背包滿了，'+full+' 條先放生）':''),4200)}
/* 等開場的讀取畫面收起來再收，提示才看得到 */const loading=()=>{const l=document.getElementById('loading');if(!l||l.hidden)return false;const c=getComputedStyle(l);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.05};
let tries=0;const wait=setInterval(()=>{if(++tries>900)clearInterval(wait);if(loading()||!LX.meAv()||document.hidden)return;clearInterval(wait);receive()},700);
addEventListener('storage',e=>{if(e.key===Y.KEY)setTimeout(()=>loading()||receive(),400)});addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>loading()||receive(),300)});
/* ---------- 圖鑑的「雲湖」分頁 ---------- */
let tab='f',top='';const got=(k,id)=>k==='b'?LX.BUGDEX()[id]:k==='d'?LF().yd?.[id]:LF().fish[id],num=k=>(k==='b'?Y.bugs:k==='d'?Y.digs:Y.fish).filter(q=>got(k,q.id)?.[0]).length;
const regions=()=>'<div class="row" style="flex-wrap:wrap">'+top+'<button class="primary" aria-pressed="true" data-act="lfDexTab" data-v="yunhu">雲湖</button></div>';
// 舊收藏另列，不佔新圖鑑的格子。
function formerDigs(){
 const found=(Y.oldDigIds||[]).filter(id=>got('d',id)?.[0]&&LX.DIG_BY[id]);
 if(!found.length)return '';
 return '<details><summary>過去在雲湖挖到的小鎮物品（'+found.length+' 種）</summary><p class="note">'+found.map(id=>LX.DIG_BY[id][1]+' × '+got('d',id)[0]).join('、')+'</p></details>'
}
function page(){const L=tab==='b'?Y.bugs:tab==='d'?Y.digs:Y.fish,P=tab!=='f';openSheet('lfDex','📖 雲湖',regions()+'<div class="row" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:9px 0">'+[['f','魚'],['b','昆蟲'],['d','挖寶']].map(([k,n])=>'<button class="'+(tab===k?'primary':'secondary')+'" data-act="yunhuTab" data-v="'+k+'">'+n+'<br><small style="color:inherit">'+num(k)+' / '+(k==='d'?Y.digs:k==='b'?Y.bugs:Y.fish).length+'</small></button>').join('')+'</div><p class="note">'+(tab==='d'?'看見地上發光的裂縫，走近用鏟子挖。鏟子和每天的次數跟小鎮共用。':'沒遇過的只看得到黑影，點一下看牠住在哪裡。登錄 8、12、16 種以後，才有機會遇到三種傳說。')+'</p>'+(tab==='d'?formerDigs():'')+'<div class="lf-dex">'+L.map(q=>{const e=got(tab,q.id)?.[0];return '<button data-act="yunhuOne" data-v="'+q.id+'" class="'+(e?'':'no')+'"><img alt="" src="'+(P?q.pic:e?q.icon:q.dark)+'?v=1" style="'+(P?'height:64px;'+(e?'':'filter:brightness(0) opacity(.4)'):'')+'"><b>'+(e?q.n:'？？？')+'</b><small>'+(e?e+(tab==='b'?' 隻':tab==='d'?' 個':' 條'):'★'.repeat(q.r))+'</small></button>'}).join('')+'</div>')}
HANDLERS.yunhuTab=v=>{tab=v==='b'||v==='d'?v:'f';page()};
const oneDig=q=>{const e=got('d',q.id),n=e?.[0];openSheet('lfDexOne','📖 '+(n?q.n:'？？？'),'<div class="lf-card"><div style="text-align:center"><img alt="" src="'+q.pic+'?v=1" style="width:140px;height:140px;object-fit:contain;'+(n?'':'filter:brightness(0) opacity(.4)')+'"></div><div class="nm">'+(n?q.n:'還沒挖到')+'</div><div class="st">'+star(q.r)+'　'+RN[q.r]+'</div><p class="lead" style="margin:8px 0">'+(n?q.d:'還不知道是什麼東西。')+'</p><p class="note">'+q.where+(n?'<br>在雲湖挖到過 '+n+' 個　'+q.category+(q.ap?'<br>'+(LF().yhAp?.[q.id]?.[2]?'✔ 小潘鑑定過真品　':'拿給收藏家小潘看真假　')+'真品 '+q.ap[0]+' 幣・仿作 '+q.ap[1]+' 幣':'・'+q.p+' 幣'):'')+'</p></div><div class="row"><button class="secondary" data-act="yunhuTab" data-v="d">回圖鑑</button></div>')};
HANDLERS.yunhuOne=id=>{if(Y.digBy[id])return oneDig(Y.digBy[id]);const b=Y.bugBy[id],q=b||Y.fishBy[id];if(!q)return;const k=b?'b':'f',e=got(k,id),n=e?.[0],big=b?e?.[2]:e?.[1];openSheet('lfDexOne','📖 '+(n?q.n:'？？？'),'<div class="lf-card"><div style="text-align:center"><img alt="" src="'+(b?q.pic:n?q.icon:q.dark)+'?v=1" style="'+(b?'width:140px;height:140px;object-fit:contain;'+(n?'':'filter:brightness(0) opacity(.4)'):'')+'"></div><div class="nm">'+(n?q.n:b?'還沒抓到':'還沒釣到')+'</div><div class="st">'+star(q.r)+'　'+RN[q.r]+(b?'':'・淡水魚')+'</div><p class="lead" style="margin:8px 0">'+(n?q.d:b?'還不知道是什麼樣的蟲。':'還不知道是什麼樣的魚。')+'</p><p class="note">住在：'+(b?q.at:q.where)+'<br>什麼時候：'+Y.when(q.t)+(b?'':'<br>'+(q.gate?'只吃：':'愛吃：')+Y.food(q)+(q.need?'<br>只有這支竿釣得起來：'+q.need:''))+(q.lure?'<br>雲湖專屬餌・'+Y.lures[q.lure].n+'（機率 ×5）':'')+(q.gate?'<br>登錄 '+q.gate+' 種雲湖的'+(b?'昆蟲':'魚')+'以後，才有機會遇到。':'')+(n?'<br>'+(b?'抓過 '+n+' 隻':'釣過 '+n+' 條')+(big?'，最大 '+big+' 公分':'')+(b?'・小潘收購 '+q.p+' 幣':''):'')+'</p></div><div class="row"><button class="secondary" data-act="yunhuTab" data-v="'+k+'">回圖鑑</button></div>')};
/* 每次打開圖鑑，在上面那一排按鈕最後面補一顆「雲湖」（正式版的排法不一樣，兩種都認得） */
const inject=()=>{const s=document.querySelector('[data-act="lfDexTab"][data-v="s"]'),row=s&&s.parentElement;if(!row||row.querySelector('[data-v="yunhu"]'))return;top=[...row.children].map(b=>{const c=b.cloneNode(true);c.className='secondary';c.setAttribute('aria-pressed','false');return c.outerHTML}).join('');const b=s.cloneNode(false);b.className='secondary';b.setAttribute('aria-pressed','false');b.dataset.v='yunhu';b.textContent='雲湖';row.append(b);if(getComputedStyle(row).display==='grid')row.style.gridTemplateColumns='repeat('+row.children.length+',minmax(0,1fr))';else row.style.flexWrap='wrap'};
for(const k of ['lfDex','lfDexTab','bagDex67']){const f=HANDLERS[k];if(!f)continue;HANDLERS[k]=(v,...a)=>{if(k==='lfDexTab'&&v==='yunhu')return page();const r=f(v,...a);inject();return r}}
if(LX.L.dex){const f=LX.L.dex;LX.L.dex=(...a)=>{const r=f(...a);inject();return r}}
/* 從別的地方點到雲湖的蟲或魚，也看這裡的介紹 */
for(const k of ['lfBugOne','lfDexOne']){const f=HANDLERS[k];if(f)HANDLERS[k]=(v,...a)=>Y.bugBy[v]||Y.fishBy[v]?HANDLERS.yunhuOne(v):f(v,...a)}
/* 小潘那邊寫的「昆蟲圖鑑 幾／幾」是小鎮的，雲湖的分開寫 */
{const f=HANDLERS.lfBugCol;if(f)HANDLERS.lfBugCol=(...a)=>{const r=f(...a),n=num('b');if(n)for(const p of document.querySelectorAll('.note'))if(/昆蟲圖鑑 \d+\/\d+/.test(p.innerHTML)){p.innerHTML=p.innerHTML.replace(/昆蟲圖鑑 (\d+)\/(\d+)/,(m,c,t)=>'昆蟲圖鑑 '+Math.max(0,c-n)+'/'+t+'、雲湖 '+n+'/20');break}return r}}
window.MZ_YUNHU={page,receive};
})();
