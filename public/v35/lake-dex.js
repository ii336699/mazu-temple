/* 主遊戲圖鑑的「雲湖」分頁（主委 12/25 20:35：「不用另外做雲湖圖鑑 遊戲本身就有圖鑑 只要開雲湖分頁」）。
   名單：three-maps/catch/data.js。紀錄：雲湖地圖寫在 yunhu.dex。
   主委還沒說開放以前，正式站看不到這個分頁（OPEN＝false），只有測試網址看得到。 */
window.LAKEDEX=(()=>{
'use strict';
const OPEN=false,on=OPEN||location.hostname!=='mazu-temple.harper88888.workers.dev';
const TAB={lf:['fish','淡水','條','還沒釣到','釣過'],lb:['bug','昆蟲','隻','還沒抓到','抓過'],ld:['dig','挖掘','個','還沒挖到','挖過']};let cur='lf',E=null;
const L=()=>window.LakeDex,has=v=>on&&!!L()&&(v==='lake'||!!TAB[v]),pick=v=>cur=v==='lake'?cur:v;
const img=(o,c,s='')=>'<img style="'+(c?'':'filter:brightness(.12);')+s+'" src="/'+o.pic+'?v='+L().v+'" alt="">';
function show(v,env){E=env;cur=v;const D=L(),S=D.load(),t=TAB[v],list=D[t[0]];E.H.lakeDexOne=one;
 E.openSheet('lfDex','📖 雲湖',E.regions()+E.row(Object.keys(TAB).map(k=>E.btn(k,TAB[k][1]+'<br><small style="color:inherit">'+D.count(D[TAB[k][0]],S)+' / '+D[TAB[k][0]].length+'</small>',k===v)).join(''),3)+'<p class="note">'+({lf:'點黑影看哪裡釣得到。稀有的魚不是天天都來。',lb:'點黑影看哪裡抓得到。慢慢走過去，牠才不會飛走。',ld:'每天有八個地方的土會鬆開，挖挖看。'})[v]+'</p><div class="lf-dex">'+list.map(o=>{const e=S.got[o.id];return '<button data-act="lakeDexOne" data-v="'+o.id+'" class="'+(e?'':'no')+'">'+img(o,e)+'<b>'+(e?o.n:'？？？')+'</b><small>'+(e?e[0]+' '+t[2]:'★'.repeat(o.r))+'</small></button>'}).join('')+'</div>')}
function one(id){const D=L(),o=D.by[id];if(!o)return;const e=D.load().got[id],t=TAB['l'+o.k];E.openSheet('lfDexOne','📖 '+(e?o.n:'？？？'),'<div class="lf-card">'+img(o,e)+'<div class="nm">'+(e?o.n:t[3])+'</div><div class="st">'+'★'.repeat(o.r)+'☆'.repeat(4-o.r)+'　'+D.RN[o.r]+'・雲湖</div>'+(e?'<p class="lead" style="margin:8px 0">'+o.d+'</p><p class="note">出沒：'+o.w+'<br>'+t[4]+' '+e[0]+' '+t[2]+'，最大 '+e[1]+' 公分。</p>':'<p class="lead" style="margin:8px 0">出沒：'+o.w+'。</p>')+'<div class="row"><button class="secondary" data-act="lfDex">回圖鑑</button></div></div>')}
return {get on(){return on&&!!L()},has,pick,show}})();
