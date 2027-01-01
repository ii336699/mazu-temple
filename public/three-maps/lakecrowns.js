/* 雲湖收藏 07–09。12/28 22:57 主委「是正常頭飾 哪裡都可以戴」：小鎮那邊由 wild/lakegear.js 接，兩邊戴的是同一頂。
   在這裡戴上、拿下會記時間（lakeCrownAt），回小鎮照著換；小鎮後來換過的話，以小鎮帶過來的身體為準（LakeMe.head、LakeMe.at）。 */
window.LakeCrowns = (() => {
  'use strict';
  const T = THREE, base = '/three-maps/models/crowns/';
  const catalog = [
    {id:'Jade', name:'青山玉簪', scale:[.326,.260,.315], y:.163, z:.003},
    {id:'Plum', name:'梅花髮飾', scale:[.337,.260,.320], y:.180, z:-.006},
    {id:'Daisy', name:'雛菊花環', scale:[.324,.258,.314], y:.178, z:0}
  ];
  const TOWN = {Jade:'hl_jade', Plum:'hl_plum', Daisy:'hl_daisy'};
  const inTown = () => catalog.find(c=>TOWN[c.id]===window.LakeMe?.head);   // 小鎮帶過來的身體已經戴著的那頂
  const mine = () => (story?.lakeCrownAt||0) >= (window.LakeMe?.at||0);       // 最後一次是在這裡換的
  const state = new WeakMap(), cache = new Map();
  let story, save, notify, current, lastWarning = -Infinity;
  const owned = c => !!c && !!story?.got?.some(g=>g.name===c.name);
  const selected = () => mine() ? catalog.find(c=>c.id===story?.lakeCrown && owned(c)) : inTown();
  // 要另外畫上去的：身體上已經有的就不用再畫一次。bare＝在這裡把小鎮戴來的那頂拿下來
  const drawn = () => current && current!==inTown() ? current : undefined;
  const bare = () => !current && !!inTown();
  function connect(s, persist, say) {
    story=s; save=persist; notify=say;
    if (s?.lakeCrown && !s.lakeCrownAt && catalog.some(c=>c.id===s.lakeCrown && owned(c))) s.lakeCrownAt=Date.now(); // 以前戴的
    current=selected();
  }
  function toggle(id) {
    const item=catalog.find(c=>c.id===id);
    if (!owned(item)) return false;
    current=selected();
    current=item===current ? undefined : item;
    if (current) story.lakeCrown=current.id;
    else delete story.lakeCrown;
    story.lakeCrownAt=Math.max(Date.now(),(window.LakeMe?.at||0)+1);
    save();
    return true;
  }
  function icon(name,style) {
    const item=catalog.find(c=>c.name===name);
    return item ? '<img alt="" src="'+base+(item.id==='Jade'?'Jade4':item.id)+'.webp" style="'+style+'">' : '';
  }
  function book() {
    current=selected();
    const earned=catalog.filter(owned);
    if (!earned.length) return '';
    return '<h4>雲湖頭飾</h4>'+earned.map(c=>
      '<div class="q">'+icon(c.name,'width:68px;height:68px;object-fit:contain')+
      '<span>'+c.name+(c===current?'<small>佩戴中</small>':'')+'</span>'+
      '<button type="button" data-crown="'+c.id+'">'+(c===current?'卸下':'戴上')+'</button></div>'
    ).join('')+'<p class="n">雲湖、小鎮都可以戴。在小鎮的話，到背包的「頭飾」換。</p>';
  }
  function asset(item,far) {
    const file=(item.id==='Jade'?'Jade4':item.id)+(far?'-LOD':'')+'.glb';
    if (!cache.has(file)) {
      const request=new T.GLTFLoader().loadAsync(base+file).then(g=>{
        const mesh=g.scene.children[0];
        if (!mesh?.isMesh || !mesh.geometry.attributes.color) throw Error(file);
        // 髮髻旁的兩折緞帶向外讓開。共用幾何只調整一次。
        if (item.id==='Daisy') {
          const p=mesh.geometry.attributes.position, sat=t=>Math.max(0,Math.min(1,t));
          for (let i=0;i<p.count;i++) {
            const x=p.getX(i);
            p.setX(i,x+Math.sign(x)*.135*sat((-p.getY(i)-.27)/.29)*sat((Math.abs(x)-.42)/.18));
          }
          p.needsUpdate=true; mesh.geometry.computeBoundingBox(); mesh.geometry.computeBoundingSphere();
        }
        return mesh;
      }).catch(e=>{cache.delete(file);throw e});
      cache.set(file,request);
    }
    return cache.get(file);
  }
  function remove(u,r,cover) {
    if (r.mesh) {
      r.mesh.removeFromParent ? r.mesh.removeFromParent() : u.J.head.remove(r.mesh);
      r.mesh=null;
    }
    if (r.original && !cover) {
      u.hat.forEach((m,i)=>{m.visible=r.original[i]});
      r.original=null;
    }
    r.key=''; r.pending=''; r.token++;
  }
  // update() 由原本角色動畫呼叫。影子、倒影只要求低面數；近景有兩段切換距離。
  function update(G,u,dt) {
    const cover=!!u.skin.head.children.length;
    let r=state.get(u);
    current=selected(); // 身體的資料比較晚才讀到，每次都重看
    const active=drawn();
    if (bare()!==!!u.lakeBare) { u.lakeBare=bare(); if (!r?.original) u.hat.forEach(m=>{m.visible=!u.lakeBare}); }
    if (!active || cover) {
      if (r && (r.key||r.pending||(!cover&&r.original))) remove(u,r,cover);
      return;
    }
    if (!r) {
      r={token:0,key:'',pending:'',timer:0,far:false,item:null,original:null};
      state.set(u,r);
    }
    if (r.item===active && (r.timer-=dt)>0) return;
    r.item=active; r.timer=.24;
    const head=u.J.head, mask=head.layers.mask, cam=window.Lake?.ctx?.camera;
    r.far=!(mask&1) || !!(cam && G.position.distanceToSquared(cam.position)>(r.far?36:64));
    const item=active, key=item.id+(r.far?'-LOD':'');
    if (key===r.pending) return;
    if (key===r.key) {
      if (r.pending) {r.token++;r.pending=''}
      return;
    }
    const ticket=++r.token;
    r.pending=key;
    asset(item,r.far).then(src=>{
      if (ticket!==r.token) return;
      r.pending='';
      if (drawn()!==item || u.skin.head.children.length || !G.parent) return;
      const mesh=new T.Mesh(src.geometry,src.material);
      const skull=window.LakeMe?.data?.skull || [-.26,.26,.26];
      const k=Math.max(.76,Math.min(1.4,(skull[1]-skull[0])/.52));
      mesh.name='雲湖 · '+item.name;
      mesh.scale.set(...item.scale).multiplyScalar(k);
      mesh.position.set(0,(skull[0]+skull[1])/2+k*item.y,k*item.z);
      mesh.layers.mask=head.layers.mask;
      mesh.castShadow=!!(mesh.layers.mask&32);
      if (!r.original) r.original=u.hat.map(m=>m.visible);
      u.hat.forEach(m=>{m.visible=false});
      if (r.mesh) head.remove(r.mesh);
      head.add(mesh);
      r.key=key; r.mesh=mesh;
    }).catch(error=>{
      if (r.token!==ticket) return;
      r.pending='';r.timer=6;
      const now=performance.now();
      if (now-lastWarning>12000) {
        lastWarning=now; console.warn('雲湖頭飾',error);
        notify?.('頭飾載入中斷，稍後會再試一次');
      }
    });
  }
  // 只接雲湖既有公開介面，沿用原來的領獎、重播和存檔流程。
  function bindBook(lake,ui,panel) {
    connect(lake.S,lake.save,message=>{
      const status=panel.querySelector('[data-crown-status]');
      if(status)status.textContent=message;
    });
    function refresh() {
      const page=panel.querySelector('article');
      if(!page)return;
      const html=book();
      let section=page.querySelector('[data-crown-list]');
      if(!html){section?.remove();return}
      if(!section){
        section=document.createElement('section');
        section.setAttribute('data-crown-list','');
        const sound=page.querySelector('button[data-a="snd"]')?.closest('.q');
        page.insertBefore(section,sound?.parentNode===page?sound:null);
      }
      section.innerHTML=html+'<small data-crown-status role="status"></small>';
    }
    new MutationObserver(refresh).observe(panel,{childList:true});
    refresh();
    panel.addEventListener('click',e=>{
      const button=e.target.closest('button[data-crown]');
      if(!button || !toggle(button.dataset.crown))return;
      e.stopPropagation();
      refresh();
      // 湖面小船上的角色不一定會跑走路動畫。
      const players=[];
      window.Lake?.ctx?.scene?.traverse(o=>{if(o.userData?.body?.userData?.me)players.push(o)});
      for(const o of players)update(o,o.userData.body.userData,1);
    });
    new MutationObserver(records=>{
      for(const row of records)for(const node of row.addedNodes){
        if(node.id!=='lkPic'||!node.classList.contains('prize'))continue;
        const title=node.querySelector('figure b');
        const html=icon(title?.textContent,'width:min(36vw,23vh);margin:auto');
        if(title && html)title.insertAdjacentHTML('beforebegin',html);
      }
    }).observe(ui,{childList:true});
  }
  if(window.LakeStory)bindBook(window.LakeStory,document.getElementById('lk'),document.getElementById('lkBook'));
  return {connect,toggle,icon,book,update};
})();
