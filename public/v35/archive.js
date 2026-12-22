// 本機圖鑑由完成旗標推導獎勵。只在打開圖鑑時載入當頁圖版。
window.archive36=function(region,stamps,stop,world){
 const area=fieldGuide36.find(x=>x.id===region),key='tianhou.nature.1.'+region;
 let root,tab=0,raf=0,seen=new Set();
 const wardrobe=window.trailRewards36(world,region,stamps);
 try{seen=new Set(JSON.parse(localStorage.getItem(key))||[])}catch{}
 const names=()=>tab?area.insects:area.fish;
 function syncHill56(){
   if(region==='moon'&&window.MirrorFish55?.caught){
     for(const f of MirrorFish55.list)seen.delete(f.n);
     for(const name of MirrorFish55.caught())seen.add(name);
     if(MirrorFish55.caughtBugs){
       for(const name of area.insects)seen.delete(name);
       for(const name of MirrorFish55.caughtBugs())seen.add(name);
     }
   }
 }
 function reward(id){return area.quests.find(x=>x[0]===id)?.[2]||'行旅紀念章';}
 function close(){if(!root)return;cancelAnimationFrame(raf);root.remove();root=null;window.moonBusy29=false;stop();}
 function open(){
   if(root)return;
   stop();window.moonBusy29=true;root=document.createElement('div');root.id='natural36';document.body.append(root);
   root.innerHTML='<style>#natural36{position:fixed;inset:0;display:grid;place-items:center;background:#101721b8;z-index:200002;touch-action:pan-y;color:#332a24;font-family:system-ui}#natural36 article{width:min(94vw,740px);max-height:90dvh;overflow:auto;background:#fcf5e7;border-radius:21px;border:2px solid #d2ac77;box-shadow:0 18px 80px #0007;padding:0 16px 18px;box-sizing:border-box;overscroll-behavior:contain;touch-action:pan-y}#natural36 header{position:sticky;top:0;background:#fcf5e7ef;padding:10px 0;z-index:3}#natural36 h2{font:700 22px serif;color:#5b3526;margin:0 0 6px}#natural36 button{background:#eadfc9;border:0;box-shadow:none;font:bold clamp(12px,2.7vw,16px) system-ui;color:#4d3927;border-radius:12px;padding:10px;min-height:39px;margin:2px;cursor:pointer;text-shadow:none}#natural36 button:disabled{opacity:.6}#natural36 button.on{background:#245453;color:white}#natural36 .legend{background:#ffda86}#natural36 section{display:grid;grid-template-columns:repeat(5,1fr)}#natural36 img{display:block;width:100%;border-radius:13px}#natural36 p{margin:7px 2px;font-size:15px;color:#6b5544}#natural36 .prize{display:flex;justify-content:space-between;padding:11px 2px;border-bottom:1px solid #d6c4ac;gap:14px;font-size:15px}#natural36 canvas{width:100%;max-height:52dvh;touch-action:none;border-radius:15px}#natural36 button.exit{float:right}#natural36 b{color:#265f56}@media(max-width:540px){#natural36 article{padding:0 9px 12px}#natural36 section{grid-template-columns:repeat(3,1fr)}#natural36 h2{font-size:19px}}</style><article role="dialog" aria-modal="true"><header><button class="exit">關閉</button><h2>'+area.name+'　／　旅行珍藏</h2><nav></nav></header><main></main></article>';
   root.querySelector('.exit').onclick=close;
   root.onpointerdown=e=>e.stopPropagation();root.onclick=e=>e.stopPropagation();
   for(const [i,name] of ['釣魚','捕蟲','獎勵'].entries()){const btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>{tab=i;page()};root.querySelector('nav').append(btn);}
   page();
 }
 function page(){
   cancelAnimationFrame(raf);root.querySelector('article').scrollTop=0;
   root.querySelectorAll('nav button').forEach((b,i)=>b.className=tab===i?'on':'');
   const box=root.querySelector('main'),got=stamps();
   if(got.includes('des_s04'))seen.add('金甲蟲');
   if(got.includes('des_s09'))seen.add('石門鯰');

   if(tab===2){
     const row=fieldGuide36.indexOf(area),plate=[['moon_main','moon_s02','moon_s03','moon_shadow'],['bad_train','bad_bones','bad_mail','bad_s04'],['cl_river','cl_peak','cl_night','cl_s06'],['des_train','des_sun','des_well','des_tomb']][row];
     box.innerHTML='<p>打勾代表已獲得。可試戴頭飾或在身旁展示一件家具，換區後收回。圖為設計稿。</p>'+(region==='moon'?[['moon_complete50','全圖完成 · 月下花見','櫻月屏風、櫻花床、花見茶几、流螢燈<br>四件非賣品 · 回家可分開擺設'],...area.quests]:area.quests).map(([id,name,item])=>{
       const col=plate.indexOf(id),have=got.includes(id),act=wardrobe.action(id);
       const icon60={moon_shadow:'lamp60',moon_s08:'crane60',moon_main:'antlercap72',moon_s02:'owlcap72'}[id]; /* (12/23 主委: the hat rewards show the hat itself) */
       const art=icon60?'<div style="width:54px;height:54px;flex:none;background:url(/v35/moon67/'+icon60+'.webp) center/contain no-repeat;'+(have?'':'filter:grayscale(1);opacity:.55')+'"></div>':col<0?'':'<div style="width:54px;height:54px;flex:none;border-radius:12px;background:url(/v35/atlas/gifts.webp) '+(col*100/3)+'% '+(row*100/3)+'% /400% 400%;'+(have?'':'filter:grayscale(1);opacity:.55')+'"></div>';
       return '<div class="prize" style="align-items:center">'+art+'<span style="flex:1">'+(have?'✓':'◇')+'　'+name+'<br><b>'+item+'</b></span>'+(act&&have?'<button data-gift="'+id+'">'+act+'</button>':'')+'</div>';
     }).join('');
     box.querySelectorAll('[data-gift]').forEach(b=>b.onclick=()=>{if(wardrobe.use(b.dataset.gift))close();else box.querySelector('p').textContent='這裡沒有足夠的平地，換個位置再試試。'});return;
   }
   syncHill56();
   const n=names(),have=n.filter(name=>seen.has(name)).length;
   if(region==='moon'&&!tab){
     const fish=MirrorFish55.list;
     box.innerHTML='<p>鏡湖與流螢潭　'+have+' / 16　·　點魚查看習性與用餌。金色為傳說。</p><p id="lakeHint55" style="background:#f3e7d0;border-radius:12px;padding:10px"></p><section>'+fish.map(f=>'<button class="'+(f.gate?'legend':'')+'"><img alt="" src="'+f.icon+'" style="aspect-ratio:25/16;object-fit:contain">'+(seen.has(f.n)?'✓ ':f.gate?'✦ ':'')+f.n+'</button>').join('')+'</section>';
     const tip=box.querySelector('#lakeHint55');
     box.querySelectorAll('section button').forEach((b,i)=>b.onclick=()=>{
       const f=fish[i];tip.innerHTML='<b>'+f.n+'　'+['','常見','少見','稀有','傳說'][f.r]+'　'+(seen.has(f.n)?'已登錄':'尚未釣到')+'</b><br>'+f.d+(f.gate>have?' 還差 '+(f.gate-have)+' 種。':'');
       root.querySelector('article').scrollTop=0;
     });
     box.querySelector('section button').click();return;
   }
   const image='/v35/atlas/'+region+(tab?'-insects':'-fish')+'.webp';
   box.innerHTML='<p>'+ (tab?'林間觀察':'水岸垂釣')+'　'+have+' / 15　·　收集同類 8 種開啟第一隻傳說，12 種開啟第二隻。</p><img alt="'+area.name+'生態圖版" src="'+image+'"><p>圖版依序排列。點選查看紀錄。</p><section>'+n.map((s,i)=>'<button '+(i>=13?'class="legend" ':'')+(i===13&&have<8||i===14&&have<12?'disabled':'')+'>'+(seen.has(s)?'✓':i>=13?'✦':'')+(i+1)+'<br>'+s+'</button>').join('')+'</section>';
   box.querySelectorAll('section button').forEach((b,i)=>b.onclick=()=>{box.querySelector('img+p').textContent=n[i]+'　·　'+(seen.has(n[i])?'已登錄':tab?'帶捕蟲網，到野外觀察昆蟲。':region==='moon'&&n[i]==='月光魚'?'在螢火谷徒步追流螢，等牠停下捉來當餌，到鏡湖下竿。':'在水邊裝好溪釣竿與魚餌，等浮標下沉再拉竿。')});
 }
 function species(bug,want,glowBait=false){
   syncHill56();
   const pool=bug?area.insects:area.fish,n=pool.filter(x=>seen.has(x)).length;
   if(!bug&&region==='moon')return MirrorFish55.pick(seen,glowBait===true?'螢火蟲餌':glowBait);
   if(want&&pool.includes(want))return want;
   if(bug&&region==='moon'){
     // Share the forest's 1/150 roll across all unlocked legendary species.
     const unlocked=n>=12?2:n>=8?1:0;
     if(unlocked&&Math.random()<1/150)return pool[13+Math.floor(Math.random()*unlocked)];
     return pool[Math.floor(Math.random()*13)];
   }
   const choices=pool.slice(0,n<8?13:n<12?14:15);
   return choices[Math.floor(Math.random()*choices.length)];
 }
 function record(name){
   if(!name)return;
   seen.add(name);try{localStorage.setItem(key,JSON.stringify([...seen]))}catch{}
 }
 window.addEventListener('keydown',e=>{if(root&&e.key==='Escape'){e.stopImmediatePropagation();close()}},true);
 return {open,close,active:()=>!!root,reward,species,record};
};
// 低面數可換模型。只掛接本機預覽場景和角色，與正式裝備表分開。
window.trailRewards36=function(w,region,stamps){
 const hats=['moon_main','moon_s02','bad_s01','bad_mail','cl_peak','cl_s06','cl_s08','des_train','des_tomb'];
 const furnishings=['moon_complete50','moon_s03','bad_train','bad_s04','cl_s05','cl_s01','des_s02','des_well'];
 let hat='',placed='',hatRoot,display;
 const action=id=>!w?'':(id==='moon_main'||id==='moon_s02')?'穿戴／取下':hats.includes(id)?hat===id?'取下':'試戴':furnishings.includes(id)?placed===id?'收起':'擺到身旁':'';
 if(!w)return {action};
 const {T,sc,zone,player}=w,cache={},geos={},mats={};
 const gold=0xf1b659,bark=0x733932,blue=0x25548a,teal=0x20655d,cream=0xffe7af;
 function shape(o,k,c,x,y,z,a,b,d,angle=0){
   const geo=geos[k]||(geos[k]=k==='cube'?new T.BoxGeometry():k==='disc'?new T.CylinderGeometry(1,1,1,24):k==='point'?new T.ConeGeometry(1,1,20):new T.SphereGeometry(1,18,12));
   const mat=mats[c]||(mats[c]=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.66}));
   const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.z=angle;m.scale.set(a,b,d);o.add(m);return m;
 }
 function make(id){
   if(cache[id])return cache[id];
   const g=cache[id]=new T.Group();g.name='行旅珍藏 '+id;g.userData.noMerge=true;
   const S=(...v)=>shape(g,...v),dot=(c,x,y,z,r)=>S('orb',c,x,y,z,r,r,r);
   if(id==='moon_s03'){const ch=Hill59.chime(T);ch.position.y=1.15;g.add(ch);return g}
   if(id==='moon_complete50'){
     window.hanami58(T,g,()=>{detach(g);delete cache[id];if(display===g)placed='';window.alert('家具沒載入，請再試一次。')});
     return g;
   }
   if(id==='moon_main'||id==='moon_s02'){
     const src=w.models[{moon_main:'Antlers',moon_s02:'Feather'}[id]];
     const m=src.clone(true);m.visible=true;m.position.set(0,0,0);m.rotation.set(0,0,0);
     const box=new T.Box3().setFromObject(m),v=box.getSize(new T.Vector3()),p=box.getCenter(new T.Vector3()),scale=(id==='moon_s02'?.44:.94)/Math.max(.01,v.x,v.y,v.z);
     m.scale.multiplyScalar(scale);m.position.set(-p.x*scale,-box.min.y*scale,-p.z*scale);
     if(id==='moon_s02')m.position.x+=.23;g.add(m);
   }else if(id==='bad_s01'||id==='cl_s08'){
     if(id==='bad_s01'){S('disc',bark,0,.04,0,.53,.06,.45);S('orb',0xad6433,0,.114,0,.353,.235,.33);S('disc',0x53342b,0,.115,0,.348,.073,.335);dot(gold,0,.12,.335,.058);}
     else{S('point',0xc19050,0,.1,0,.56,.34,.56);S('disc',bark,0,-.059,0,.55,.027,.55);}
   }else if(id==='bad_mail'||id==='des_train'){
     S('orb',id==='des_train'?blue:bark,0,-.012,0,.394,.249,.395);
     if(id==='bad_mail'){for(const i of [-1,1]){S('orb',gold,.153*i,.08,.325,.162,.133,.068);S('orb',0x305870,.153*i,.08,.35,.131,.103,.055);S('orb',cream,.153*i-.04,.119,.405,.046,.02,.019);}}
     else{for(const i of [-1,1])S('orb',0x3275a8,0,.037,0,.425,.122,.41,i*.25);dot(gold,0,.06,.395,.085);dot(teal,0,.06,.419,.071);}
   }else if(id==='des_tomb'){
     S('disc',gold,0,.008,0,.38,.09,.38);
     for(let i=0;i<9;i++){const u=i*Math.PI*2/9,x=.31*Math.sin(u),z=.31*Math.cos(u);S('point',i%2?gold:0xe88d3f,x,.14,z,.105,i===0?.44:.29,.105);dot(blue,x,.23,z,.043);}
   }else if(id==='cl_peak'||id==='cl_s06'){
     if(id==='cl_peak')S('disc',gold,.22,.01,0,.022,.63,.022,-.87);
     for(let i=0;i<(id==='cl_peak'?1:10);i++){
       const u=i*Math.PI/5,x=id==='cl_peak'?.32:.355*Math.sin(u),z=id==='cl_peak'?.19:.355*Math.cos(u),y=id==='cl_peak'?.117:0;
       for(let j=0;j<5;j++)dot(id==='cl_peak'?0x6cdaa0:i%2?0xf88c86:cream,x+.068*Math.cos(j*1.257),y+.065*Math.sin(j*1.257),z,.052);
       dot(gold,x,y,z+.028,.053);
     }
   }else if(id==='bad_train'){
     S('cube',bark,0,.24,0,1.33,.15,.51);S('cube',teal,-.32,.52,0,.58,.58,.55);S('cube',bark,-.32,.85,0,.72,.093,.69);
     S('disc',teal,.29,.5,0,.217,.69,.217,Math.PI/2);S('disc',gold,.49,.78,0,.085,.24,.085);
     S('orb',0xffedac,.65,.5,0,.051,.112,.112).material.emissive.setHex(0xdf7626);
     for(const s of [-1,1]){S('cube',cream,-.32,.59,s*.28,.38,.24,.025);for(let j=-1;j<=1;j++)dot(gold,j*.45,.154,s*.244,.133);}
   }else if(id==='bad_s04'){
     S('disc',cream,0,.48,0,.29,.95,.29);S('point',bark,0,1.12,0,.42,.51,.42);for(let j=0;j<2;j++)S('cube',bark,0,.84,.33,.11,1.13,.05,.65+j*1.57);dot(gold,0,.84,.39,.093);
   }else if(id==='cl_s05'){
     S('disc',teal,0,.2,0,.31,.39,.31);S('disc',gold,0,.37,0,.32,.044,.32);
     for(let i=-2;i<=2;i++){S('orb',0x3c945a,.084*i,.57,0,.059,.38,.058,-.28*i);dot(0xf397a6,i*.16,.91-.064*Math.abs(i),0,.114);}
   }else if(id==='cl_s01'){S('cube',bark,0,.068,0,.94,.13,.74);for(let j of [-1,1])S('cube',bark,.38*j,.59,0,.082,1.06,.082);S('cube',bark,0,1.12,0,1.08,.1,.24);S('orb',gold,0,.79,0,.29,.31,.29);S('disc',gold,0,.57,0,.346,.1,.346);dot(bark,0,.45,0,.076);}
   else{S('disc',0xc79568,0,.2,0,.65,.4,.65);S('disc',id==='des_well'?0x62bcdb:bark,0,.42,0,.56,.05,.56);S('disc',gold,0,.61,0,.07,.43,.07);
     if(id==='des_well'){S('disc',blue,0,.85,0,.29,.05,.29);dot(0x73eef0,0,1,0,.119);}
     else for(let j=0;j<12;j++)dot(gold,.46*Math.sin(j*.524),.46,.46*Math.cos(j*.524),.035);}
   return g;
 }
 function detach(o){if(o?.parent)o.parent.remove(o);}
 const centers58={Screen:[-1.45,-.4,.76,.23],Bed:[.66,-.84,1.14,.78],Table:[-.9,1.18,.72,.44],Lamp:[.4,1.03,.30,.3],Bench:[1.5,.45,.68,.35]};
 function use(id){
   if(!action(id)||!stamps().includes(id))return false;
   if((id==='moon_main'||id==='moon_s02')&&window.MZ_QUEST?.wear59){MZ_QUEST.wear59(id);return true;} /* (the two hats are real bag hats now: wear the real one) */
   if(hats.includes(id)){
     detach(hatRoot);hat=hat===id?'':id;
     if(hat){hatRoot=make(id);hatRoot.position.y=player.head?.isObject3D ? .33 : 1.32;(player.head?.isObject3D?player.head:player.root).add(hatRoot);}
   }else{
     detach(display);placed=placed===id?'':id;
     if(placed){
       const x=player.pos.x-3000,z=player.pos.y,yaw=w.yaw();
       let p=null;
       const tea=placed==='moon_complete50', offsets={};
       let best=Infinity;
       for(let i=0;i<(tea?80:16);i++){
         const a=yaw+2.4*i+(tea?1.4:0),d=tea?[4.2,3.2,5.4,2.6,6.5][i%5]:1.41;
         const u=x+Math.cos(a)*d,v=z-Math.sin(a)*d;
         if(!w.walk(u,v)||Math.abs(zone.ground(u,v)-zone.ground(x,z))>=.42)continue;
         if(!tea){p=[u,v];break}
         let score=i*.001,valid=true;const h={};
         for(const [key,[dx,dz,rx,rz]] of Object.entries(centers58)){
           const X=u+dx*Math.cos(yaw)+dz*Math.sin(yaw),Z=v+dz*Math.cos(yaw)-dx*Math.sin(yaw);
           h[key]=zone.ground(X,Z)-zone.ground(u,v);
           if(!w.walk(X,Z)||Math.abs(h[key])>.8){valid=false;break}
           for(const side of [-1,1])for(const end of [-1,1]){
             const cx=X+side*rx*Math.cos(yaw)+end*rz*Math.sin(yaw),cz=Z+end*rz*Math.cos(yaw)-side*rx*Math.sin(yaw);
             if(!w.walk(cx,cz)||Math.abs(zone.ground(cx,cz)-zone.ground(X,Z))>.24)valid=false;
           }
           if(!valid)break;
           score+=Math.abs(h[key]);
         }
         if(valid&&score<best){best=score;p=[u,v];Object.assign(offsets,h);if(best<.08)break}
       }
       if(!p){placed='';return false;}
       display=make(id);if(tea){display.offsets58=offsets;display.align58?.()}display.position.set(p[0],zone.ground(...p)+.02,p[1]);display.rotation.y=yaw;sc.add(display);
     }
   }
   return true;
 }
 return {action,use};
};
