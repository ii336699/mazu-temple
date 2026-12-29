(()=>{
const $=id=>document.getElementById(id), journal=$('journal'),track=$('track'),api=window.Lake;
const sites={
 門:['松月花窗門',-24.6,75],渡:['霧汀烏篷渡',-1.23,34.2],灣:['松汀淺灣',27,39],竹:['聽竹幽徑',52.1,18],茶:['雲邊茶亭',60,-55],塔:['霽月琉璃塔',7.9,-9],鐘:['聽雲鐘樓',48,-10],佛:['慈雲石佛',-37,58],泉:['松壑分泉',10.5,53],廊:['聽經廊',67,-40.5],洞:['棲霞洞府',88.3,19.405],梅:['疏影梅塢',-21.13,53.6],蘭:['幽蘭石澗',51.62,-27],菊:['晴汀雛菊原',26.4,43.8],
 南:['虹橋南堍',-16.06,20.87,'bian'],橋:['虹橋拱頂',.395,6.853,'bian'],汴:['漕運碼頭',31,-18,'bian'],
 青:['西岸橋頭',30,48,'qianli'],亭:['江心亭',52,48,'qianli'],村:['東岸漁村',78,48,'qianli'],
 荷:['白蓮水道',1,19,'taiye'],鴨:['鳧雛淺灘',-8,12,'taiye'],燕:['燕影回舟',-1,-21,'taiye']
};
const scripts=[
 ['船家','我這兒有半張船票，背面畫著一座虹橋。你進畫裡問問，誰還留著另一半？','渡取走半張船票|南詢問橋頭小販|橋比對船票上的橋影|汴拼回船票|渡交還船家'],
 ['畫師','我只剩一盞清水。沿著長橋走，把三種山色帶回來吧。','塔領取白瓷盞|青收石青|亭映入江色|村取灶煙|塔交回山色盞'],
 ['船娘','小鴨跟著燕子游遠了。去白蓮下找找，划慢一點，別嚇到牠。','渡領取小舟|荷撥開蓮葉|鴨呼喚小鳧|燕護送歸隊|渡報平安'],
 ['守鐘人','霧太厚，渡船看不清岸。請照「輕、輕、重」敲三聲。','鐘接過鐘槌|鐘第一聲:輕敲,重敲|鐘第二聲:輕敲,重敲|鐘第三聲:重敲,輕敲|渡詢問船家'],
 ['行腳僧','先聽泉，再聽竹，最後到廊下告訴我，哪個聲音先到？','廊靜心|泉聽水|竹聽風|廊回答行腳僧:泉聲,竹聲'],
 ['茶婆婆','先洗茶，再聞香，最後才入口。少一道，味道可就差多了。','茶拿茶壺|泉汲泉水|茶第一道:洗茶,品茶|茶第二道:聞香,洗茶|茶最後一道:品茶,聞香'],
 ['梅花仙','昨日有片花瓣掉進泉水裡，你能順著水聲找到它嗎？','梅聽梅花仙說話|泉撈起落梅|梅送回梅花'],
 ['花匠','湖面漂來一株蘭，得趕在太陽下山前讓它重新落土。','灣撈起蘭苗|泉潤根|蘭移植蘭苗'],
 ['小禾','我想做一頂花環送給守門人，還缺花和一根能彎的竹條。','菊接下委託|菊採雛菊|竹編花環|門送出花環'],
 ['吹笛人','記住這三個音，低、高、低。回到竹林吹給我聽。','竹選竹|洞試回音|竹第一音:低音,高音|竹第二音:高音,低音|竹第三音:低音,高音'],
 ['船家','湖邊有人等船。去淺灣接客，送到塔邊，再回來交船。','渡接船|灣接客|塔送客下船|渡還船'],
 ['香客','想為遠行的家人求平安。帶一朵雛菊，沾點清泉再去石佛前。','佛聽心願|菊摘花|泉洗花|佛獻花祈福'],
 ['老漁翁','三處水岸各留了一種魚影，拿著拓紙去印下來吧。','渡取拓紙|灣拓第一尾魚影|泉拓第二尾魚影|塔拓第三尾魚影|渡交回魚拓']
];
scripts.push(...trailRoutes);
const areaOf=id=>regions.find(a=>a.id===id)||regions[0];
const regionFor=q=>regions.find(a=>a.quests.some(row=>row[0]===q.id));
const tasks=lakeTasks.map(([id,name,reward],i)=>{const [npc,text,path]=scripts[i];return {id,name,reward,npc,text,steps:path.split('|').map(s=>{const spot=i<13?null:trailSpots[s[0]], [place,x,z,map='cloudlake']=spot?[...testPoints[spot],i<26?'badlands':'desert']:sites[s[0]], [act,options]=s.slice(1).split(':');return {spot,place,x,z,map,act,answers:options?.split(',')}})}});
const key='yunhu.playtest.v1';let db={active:0,progress:{},prizes:{}},local=true;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.progress&&saved.prizes&&tasks[saved.active])db=saved}catch{local=false}
const initial=areaOf(api.start);
if(regionFor(tasks[db.active])!==initial)db.active=tasks.findIndex(q=>regionFor(q)===initial&&!db.prizes[q.id]);
if(db.active<0)db.active=tasks.findIndex(q=>regionFor(q)===initial);
const painting={bian:0,qianli:1,taiye:2};
if(api.start in painting)db.active=painting[api.start];
let prev='',brief=false,travel=false;
const step=q=>db.progress[q.id]??-1,won=q=>!!db.prizes[q.id],current=()=>tasks[db.active],target=q=>{
 const s=q.steps[Math.max(0,step(q))],loc=s?.spot&&api.point(s.map,s.spot);
 return loc?{...s,x:loc.x,z:loc.z}:s;
};
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{local=false}prev='';tick()}
function close(){journal.close();api.resetInput()}
function panel(title,html){api.resetInput();journal.innerHTML='<div class="row"><h2>'+title+'</h2><button data-do="close">關閉</button></div>'+html;if(!journal.open)journal.showModal();journal.scrollTop=0}
function maps(){
 const flat=document.body.classList.contains('flat')?'&flat=1':'';
 const viaPass=new URLSearchParams(location.search).get('from')==='xishan'&&areaOf(api.state().zoneId).id==='cloudlake';
 const home=viaPass?'<a class="quest" href="/?from=yunhu"><b>回西山</b><em>雲湖月洞門 ›</em></a>':'';
 const link=v=>'<a class="quest" href="?zone='+v.id+flat+(viaPass&&areaOf(v.id).id==='cloudlake'?'&amp;from=xishan':'')+'"><b>'+v.title+'</b><em>'+(api.state().zoneId===v.id?'重新進入':'進入 ›')+'</em></a>';
 panel('換地圖',home+(/[a-z0-9]-mazu-temple\.|127\.0\.0\.1|localhost/.test(location.hostname)?'<a class="quest" href="workshop.html?zone='+areaOf(api.state().zoneId).id+flat+'">委託人小遊戲 · 測試用 ›</a>':'')+'<p>換到別的地方，任務進度會幫你留著。</p>'+api.trips.slice(0,3).map(link).join('')+'<h3>雲湖 · 塔內畫閣</h3>'+api.trips.slice(3).map(link).join(''))
}
function book(area=regionFor(current())){
 const list=tasks.filter(q=>regionFor(q)===area),count=list.filter(won).length;
 panel(area.name+'任務簿','<nav>'+regions.map((r,i)=>'<button data-do="area" data-i="'+i+'" aria-pressed="'+(r===area)+'">'+r.name+'</button>').join('')+'</nav><p>已領獎 '+count+' / '+list.length+'　·　'+(local?'本機存檔':'本次暫存')+'<br>圖鑑任務 · 測試流程，獎勵不寫入正式服。</p><details><summary>地區圖鑑 · 魚類與昆蟲</summary><p>魚類<br>'+area.fish.join('、')+'</p><p>昆蟲<br>'+area.insects.join('、')+'</p></details>'+list.map((q,i)=>(i===0?'<h3>'+(area.id==='cloudlake'?'畫中三境':'主題任務')+'</h3>':i===list.length-10?'<h3>支線委託</h3>':'')+'<button class="quest" data-do="select" data-i="'+tasks.indexOf(q)+'"><b>'+q.name+'<small>'+q.reward+'</small></b><em>'+(won(q)?'已領獎':step(q)<0?'接任務':step(q)===q.steps.length?'可領獎':step(q)+' / '+q.steps.length)+'</em></button>').join('')+'<button class="reset" data-do="wipe">重置三張地圖測試進度</button>')
}
function detail(){
 const q=current(),n=step(q),end=n===q.steps.length;
 panel(q.name,'<blockquote>'+q.npc+'「'+q.text+'」</blockquote><ol>'+q.steps.map((s,i)=>'<li class="'+(i<n?'done':'active')+'">'+(i<n?'✓ ':'')+s.place+' · '+s.act+'</li>').join('')+'</ol><p>獎勵　'+q.reward+'</p>'+(won(q)?'<p>已收進測試收藏</p>':'<button class="go" data-do="'+(end?'claim':'follow')+'">'+(n<0?'接任務':end?'領取獎勵':'繼續追蹤')+'</button>')+'<div class="row"><button class="reset" data-do="book">所有任務</button>'+(n>=0?'<button class="reset" data-do="retry">重測這一條</button>':'')+'</div>')
}
const near=(s,p)=>p.ready&&!p.viewing58&&!p.flying&&s.map===p.zoneId&&Math.hypot(s.x-p.x,s.z-p.z)<=3.4;
function tick(){
 const p=api.state(),q=current(),s=target(q),n=step(q);
 if(window.LakeHook?.owns(p.zoneId))return;
 track.hidden=!p.ready||p.viewing58||travel;if(track.hidden)return;
 const end=!s,here=s&&near(s,p),distance=!s?'':p.zoneId===s.map?Math.ceil(Math.hypot(s.x-p.x,s.z-p.z))+' m':({desert:'無盡沙漠',badlands:'寂寞曠野',cloudlake:'雲湖',qianli:'千里江山圖',taiye:'太液荷風',bian:'清明上河圖'})[s.map];
 const button=(a,t,cls='')=>'<button data-do="'+a+'" class="'+cls+'">'+t+'</button>';
 const html='<small>'+q.name+'　'+(n<0?'待接取':n+' / '+q.steps.length)+'</small>'+(brief?'':'<strong>'+(end?won(q)?'已領取 '+q.reward:'任務完成':s.place+' · '+distance)+'</strong>'+(end?'':s.act))+'<div class="row">'+button('mini',brief?'展開':'收起','dim')+(n<0?button('detail','接任務'):end?won(q)?button('book','下一個任務'):button('claim','領獎'):here?button('act',s.answers?'選擇動作':s.act):button('jump','瞬移到目標'))+'</div>';
 if(html!==prev){track.innerHTML=html;prev=html}
}
async function action(e){
 const b=e.target.closest('button');if(!b||travel)return;
 const a=b.dataset.do,q=current(),s=target(q),n=step(q);
 if(a==='area')book(regions[+b.dataset.i]);
 if(a==='mini'){brief=!brief;tick()}
 if(a==='close')close();
 if(a==='select'){db.active=+b.dataset.i;brief=false;save();detail()}
 if(a==='book')book();
 if(a==='detail')detail();
 if(a==='follow'){if(n<0)db.progress[q.id]=0;brief=false;close();save()}
 if(a==='jump'&&s){travel=true;track.hidden=true;try{await api.jump(s.map,{spot:s.spot,name:s.place,x:s.x,z:s.z,lookAt:[s.x,s.z-3]})}finally{travel=false;tick()}}
 if(a==='act'||a==='answer'){
  if(n<0||!s||!near(s,api.state())){close();return}
  if(s.answers&&a==='act'){panel(s.act,'<p>'+q.text+'</p>'+[...s.answers].sort().map(t=>'<button class="go" data-do="answer">'+t+'</button>').join(''));return}
  if(s.answers&&b.textContent!==s.answers[0]){panel('再試一次','<p>'+q.text+'</p><button class="go" data-do="close">回到這一步</button>');return}
  close();db.progress[q.id]=n+1;save();if(n+1===q.steps.length)detail();else api.tell('✓ '+s.act)
 }
 if(a==='claim'&&n===q.steps.length&&!won(q)){db.prizes[q.id]=q.reward;save();panel('已領取獎勵','<blockquote>'+q.reward+'</blockquote><p>'+q.name+' · 已完成</p><button class="go" data-do="book">回任務簿</button>')}
 if(a==='retry'||a==='wipe')panel('確認重測','<p>清除'+(a==='retry'?'「'+q.name+'」':'全部任務')+'的測試進度和測試獎勵？</p><button class="go" data-do="'+a+'Yes">確認清除</button>');
 if(a==='retryYes'){delete db.prizes[q.id];delete db.progress[q.id];save();detail()}
 if(a==='wipeYes'){db={active:0,progress:{},prizes:{}};save();book()}
}
$('travel').onclick=maps;$('menu').onclick=()=>book();journal.onclick=track.onclick=action;
document.addEventListener('keydown',e=>{if(journal.open)e.stopImmediatePropagation()},true);
setInterval(tick,250)
})();
