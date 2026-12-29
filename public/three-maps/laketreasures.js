/* 雲湖 01–07、10。收集狀態只有一份，和雲湖主線、小任務一起存放。 */
(() => {
  'use strict';
  // 家具順序也用於小鎮房間的圖集與編號。尺寸依 GLB 的比例，盆栽和鐘用桌上尺寸。
  const furniture=[
    ['01_Hongqiao','虹橋屏風','小盞的三個遊戲',2.464,1.602,.405],
    ['02_Orchid','蘭花盆栽','一株漂來的蘭',.313,.349,.161,'small'],
    ['03_CloudGuqin','流雲琴案','梅蘭菊無竹',1.630,.688,.650],
    ['04_DragonPrint','三寶魚拓','雲湖三寶・擬龍魚',1.824,1.453,.111,'wall'],
    ['05_Lotus','荷花盆栽','擺渡',.297,.305,.289,'small'],
    ['06_DawnBell','晨鐘擺飾','霧裡的晨鐘',.426,.442,.257,'small'],
    /* 毛筆字的直式掛畫（主委 12/28 22:33），tools/yunhu/teascroll.py 做的。只能加在最後面，編號才不會跑掉 */
    ['07_TeaScroll','雲霧茶譜','一壺三味',.826,1.566,.089,'wall']
  ].map(([file,n,quest,w,h,d,kind],k)=>({
    id:'yunhu'+file.slice(0,2), c:'yunhu', file,n,quest,w,h,d,k,
    p:0,src:'y',wall:kind==='wall',small:kind==='small',hide:false,top:0
  }));
  const flute={file:'10_BambooDizi',n:'青竹笛',quest:'會笑的竹子'};
  /* 紅錦小香火袋，tools/blender/fofu.py 做的。放在身上就有用，戴不戴都可以 */
  const charm={file:'08_BuddhaCharm',n:'石佛平安符',quest:'石佛前獻花'};
  const catalog=[flute,charm,...furniture], base='/three-maps/models/treasures/';
  const has=(s,c)=>!!c && Array.isArray(s?.got) && s.got.some(g=>g?.name===c.n);
  const pic=(c,style)=>'<img alt="" decoding="async" src="'+base+c.file+'.webp" style="object-fit:contain;'+style+'">';
  /* 在小鎮就拿在手上的話，來雲湖也拿著；在這裡按過收起或手持，就照按的 */
  const equipped=s=>s?.holdDizi===1&&has(s,flute)||s?.holdDizi!==0&&window.LakeMe?.hand==='bamboo_flute';
  function book(s) {
    const count=furniture.filter(c=>has(s,c)).length;
    const hand=has(s,flute)
      ? '<button type="button" data-yh-flute aria-pressed="'+equipped(s)+'">'+(equipped(s)?'收起':'手持')+'</button>'
      : '<small>未取得</small>';
    return '<h4>雲湖手持物</h4><div class="q">'+pic(flute,'width:68px;height:68px')+
      '<span>青竹笛<small>吹笛人・會笑的竹子</small></span>'+hand+'</div>'+
      (has(s,flute)?'<p class="n">在雲湖停下腳步，點「吹青竹笛」就能吹奏。</p>':'')+
      '<h4>護身符</h4><div class="q">'+pic(charm,'width:68px;height:68px;'+(has(s,charm)?'':'filter:grayscale(1);opacity:.45'))+
      '<span>石佛平安符<small>香客・石佛前獻花</small></span><small>'+(has(s,charm)?'每天多挖 5 次':'未取得')+'</small></div>'+
      '<h4>雲湖家具　'+count+' / '+furniture.length+'</h4><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(116px,100%),1fr));gap:8px">'+
      furniture.map(c=>{
        const got=has(s,c);
        return '<div style="border-radius:10px;border:1px solid #d9c79c;padding:8px 4px;text-align:center;background:#fffaf0">'+
          pic(c,'display:block;width:100%;height:84px;'+(got?'':'filter:grayscale(1);opacity:.45'))+
          '<b style="font-size:15px">'+c.n+'</b><small style="display:block;color:'+(got?'#276051':'#76542e')+
          ';font-size:13px">'+(got?'已收藏':'未取得')+'</small><small style="font-size:12px;color:#755f45">'+c.quest+'</small></div>';
      }).join('')+'</div><p class="n" style="margin:8px 0">回小鎮後，可在房間的「家具」裡選「雲湖」擺放已收藏的家具。</p>';
  }
  function bind(lake,ui,panel,message) {
    const s=lake.S, sync=()=>window.LakeDizi?.setActive(equipped(s));
    sync(); window.LakeMe?.ready?.then(sync);
    function refresh(){
      sync();
      const page=panel.querySelector('article');
      if(!page)return;
      let row=page.querySelector('[data-yh-rewards]');
      if(!row){
        row=document.createElement('section');
        row.setAttribute('data-yh-rewards','');
        const sound=page.querySelector('button[data-a="snd"]')?.closest('.q');
        page.insertBefore(row,sound?.parentNode===page?sound:null);
      }
      row.innerHTML=book(s);
    }
    new MutationObserver(refresh).observe(panel,{childList:true});
    refresh();
    panel.addEventListener('click',e=>{
      if(!e.target.closest('button[data-yh-flute]')||!has(s,flute))return;
      e.stopPropagation();
      if(equipped(s))s.holdDizi=0;
      else s.holdDizi=1;
      lake.save(); refresh();
    });
    // 大任務用獨立的領獎畫面，小任務沿用原來的完成訊息。
    new MutationObserver(records=>{
      for(const record of records)for(const node of record.addedNodes){
        if(node.id!=='lkPic'||!node.classList.contains('prize'))continue;
        const title=node.querySelector('figure b'), item=catalog.find(c=>c.n===title?.textContent);
        if(item)title.insertAdjacentHTML('beforebegin',pic(item,'width:min(40vw,23vh);height:min(40vw,23vh);margin:auto'));
      }
    }).observe(ui,{childList:true});
    new MutationObserver(()=>{
      if(message.querySelector('img'))return;
      const t=message.textContent;
      if(!t.startsWith('小任務完成'))return;
      const item=catalog.find(c=>t.endsWith('・　'+c.n));
      if(item && has(s,item))message.insertAdjacentHTML('afterbegin',pic(item,'display:block;margin:0 auto 4px;width:76px;height:min(76px,16vh)'));
    }).observe(message,{childList:true});
  }
  if(typeof module!=='undefined' && module.exports)module.exports={furniture,has,flute,charm,book,bind};
  else if(window.LakeStory)bind(window.LakeStory,...['lk','lkBook','lkMsg'].map(id=>document.getElementById(id)));
})();
