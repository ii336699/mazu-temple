/* 雲湖任務的獎勵帶回小鎮（主委 12/28 22:57）：
   「石佛平安符…功能是增加五次挖掘 放在身上不戴也有功能」「青山梅花雛菊 是正常頭飾 哪裡都可以戴」「水上漂稱號移動速度+5%」。
   23:42：平安符多的五次全部地圖共用；「水上漂要換成那稱號才有用 心靜抓蟲機率提高5%」＝名字前面換上那個稱號才算（index.html 的 lfSpeed、bugTry）。
   只有測試站會載入。index.html 留了幾個小接點（window.MZ_GEAR）：可以穿戴的清單 ids、圖示 icon、頭飾模型 head、多挖幾次 dig()、胸前的平安符 worn()/show()。
   跟青竹笛一樣放在 ACC_IDS 算好以後才加，取回碼的順序不會動。 */
(()=>{'use strict';
const FX=window.MZ_FLUX,LX=window.MZ_LIFEX;if(!FX||!LX||!FX.HAT_FIT||FX.ACC.hl_jade)return;
const {ACC,HAT_FIT,HAT_FIT0,accState,saveBag,myEq,markDirty,remotes}=FX,{T,toast,LF,HANDLERS,profSave}=LX,js=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},me=()=>LX.meAv();
/* ---------- 三頂頭飾：模型跟雲湖用同一份（three-maps/models/crowns），大小、位置照 lakecrowns.js 的數字 ---------- */
const DIR='three-maps/models/crowns/',HEAD={hl_jade:['Jade','青山玉簪',[.326,.260,.315],.163,.003,2.995],hl_plum:['Plum','梅花髮飾',[.337,.260,.320],.180,-.006,2.564],hl_daisy:['Daisy','雛菊花環',[.324,.258,.314],.178,0,2.844]},FU='fofu';
const NOTE={hl_jade:'大任務「爺爺去哪了」的禮物。頭上一座青山，還有一顆小太陽',hl_plum:'梅花仙送的，每一朵都有名字',hl_daisy:'跟菊花仙一起編的花環'},ids=Object.keys(HEAD),icon={[FU]:'acc/fofu.webp'},head={};
const files=new Map(),model=f=>{if(!files.has(f))files.set(f,new T.GLTFLoader().loadAsync(DIR+f+'.glb').then(g=>{const m=g.scene.children[0];if(!m||!m.isMesh)throw Error(f);
  /* 髮髻旁邊的緞帶往外讓開，跟雲湖一樣 */if(f.startsWith('Daisy')){const p=m.geometry.attributes.position,s=t=>Math.max(0,Math.min(1,t));for(let i=0;i<p.count;i++){const x=p.getX(i);p.setX(i,x+Math.sign(x)*.135*s((-p.getY(i)-.27)/.29)*s((Math.abs(x)-.42)/.18))}m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere()}
  m.material.envMapIntensity=.6;return m}).catch(e=>{files.delete(f);throw e}));return files.get(f)};
for(const id of ids){const [f,name,s,y,z,wide]=HEAD[id];ACC[id]={name,cat:'頭飾',slot:'head',note:NOTE[id]};icon[id]=DIR+f+'.webp';HAT_FIT[id]={w:+(s[0]*wide).toFixed(3),y:0,z:0,hc:.6};HAT_FIT0[id]={...HAT_FIT[id]};
 head[id]=(av,F)=>{const g=new T.Group(),W=HAT_FIT0[id].w,far=av!==me();const go=(n=0)=>model(f+(far?'-LOD':'')).then(src=>{if(g.userData.gone)return;const m=new T.Mesh(src.geometry,src.material),b=(q=>q&&(q.boundingBox||(q.computeBoundingBox(),q.boundingBox)))(av.head&&av.head.children[0]&&av.head.children[0].geometry),lo=b?b.min.y:-.26,hi=b?b.max.y:.26,k=Math.max(.76,Math.min(1.4,(hi-lo)/.52)),w=F&&F.w?F.w/W:1;
   m.scale.set(s[0]*k*w*(F&&F.xs||1),s[1]*k*w*(F&&F.ys||1),s[2]*k*w*(F&&F.zs||1));m.position.set(F&&F.x||0,(lo+hi)/2+k*y+(F&&F.y||0),k*z+(F&&F.z||0));m.rotation.set(F&&F.rx||0,F&&F.ry||0,F&&F.rz||0);m.castShadow=false;m.userData.noMerge=1;m.userData.hatModel=1;g.add(m);if(g.userData.onReady)g.userData.onReady()}).catch(e=>{if(n<3)setTimeout(()=>go(n+1),4000*(n+1));else console.warn('雲湖頭飾',e)});go();return g}}
/* ---------- 石佛平安符：帶在身上就每天多挖五次；戴上去，胸前看得到 ---------- */
ACC[FU]={name:'石佛平安符',cat:'裝飾品',slot:'charm',note:'石佛前獻花，香客送的。放在背包裡就有用：每天可以多挖 5 次。戴上去，胸前看得到'};
const owned=id=>{try{return !!accState().owned[id]}catch(e){return false}},worn=()=>{try{return owned(FU)&&accState().charm===FU}catch(e){return false}},dig=()=>owned(FU)?5:0;
let FM=null,FQ=null;const fu=()=>FQ||(FQ=new T.GLTFLoader().loadAsync('three-maps/models/treasures/08_BuddhaCharm.glb').then(g=>{FM=g.scene;FM.updateMatrixWorld(true);return FM}).catch(e=>{FQ=null;throw e}));
/* 掛在身體上（跟原本的平安符同一個地方）。換衣服的時候身體會重做，所以每秒看一下還在不在 */
function put(av){if(!av||!av.torso)return;let g=av._fofu;if(!av._fofuOn){if(g){g.parent&&g.parent.remove(g);av._fofu=null}return}if(av.amulet)av.amulet.visible=false;if(g&&g.parent===av.torso)return;if(!FM){fu().then(()=>put(av)).catch(()=>{});return}
 if(!g){g=av._fofu=FM.clone();g.traverse(o=>{if(o.isMesh){o.userData.noMerge=1;o.castShadow=false}});g.scale.setScalar(.205)}g.position.set(0,.268,.203);g.rotation.set(-.2,0,0);av.torso.add(g)}
function show(av,on){const was=!!av._fofuOn;av._fofuOn=!!on;if(on||was)put(av)}
let ttl=-1;const mine=()=>{const av=me();if(!av)return;/* 換了稱號，走路的速度跟著變 */{const t=FX.title();if(t!==ttl){ttl=t;window.MZ_LFSPEED&&window.MZ_LFSPEED()}}const w=worn(),was=!!av._fofuOn;show(av,w);if(was&&!w&&!av.fuAnim)av.setAmulet(FX.fuWorn())};
setInterval(()=>{try{mine();remotes.forEach(av=>av._fofuOn&&put(av))}catch(e){}},900);
{const f=HANDLERS.accWear;if(f)HANDLERS.accWear=(...a)=>{const r=f(...a);mine();return r}}
/* ---------- 收禮物：做完任務，回到小鎮就有 ---------- */
const TTL={'稱號「心靜」':58,'稱號「水上飄」':59},GIVE={'石佛平安符':FU};for(const id of ids)GIVE[HEAD[id][1]]=id;const CROWN={Jade:'hl_jade',Plum:'hl_plum',Daisy:'hl_daisy'};
function receive(){if(document.hidden||window.MZ_NOBAGSAVE||!me())return;const s=js('yunhu.story.v2');if(!s||!Array.isArray(s.got)||!s.got.length)return;const id=js('mz.id');if(!id)return;const other=[localStorage.getItem('mz.yunhu.gear.who'),(js('yunhu.wild.v1')||{}).who,localStorage.getItem('mz.flute.who'),localStorage.getItem('mz.yunhu.furniture.who')];if(other.some(w=>w&&w!==id))return;
 const names=new Set(s.got.map(g=>g&&g.name)),a=accState(),d=LF(),new_=[];let wear=false;
 for(const n in GIVE)if(names.has(n)&&!a.owned[GIVE[n]]){a.owned[GIVE[n]]=1;new_.push(n+(GIVE[n]===FU?'（每天多挖 5 次）':''));if(GIVE[n]===FU&&!a.charm){a.charm=FU;wear=true}}
 for(const n in TTL)if(names.has(n)&&!(d.yht&&d.yht[TTL[n]])){(d.yht||(d.yht={}))[TTL[n]]=1;new_.push(n+(TTL[n]===59?'（換上它，走路快 5%）':'（換上它，抓蟲機率 +5%）'))}
 /* 在雲湖戴上、拿下的頭飾，回來也一樣 */const at=+s.lakeCrownAt||0;if(at>(bagAt()|| 0)){const want=CROWN[s.lakeCrown]||0;d.lkAt=at;if(want?a.owned[want]&&a.head!==want:ids.includes(a.head)){a.head=want;wear=true}else if(!new_.length)saveBag()}
 if(!new_.length&&!wear)return;localStorage.setItem('mz.yunhu.gear.who',id);saveBag();if(wear){me().setAcc(myEq());mine();markDirty()}try{window.MZ_LFSPEED&&window.MZ_LFSPEED()}catch(e){}profSave();if(new_.length)toast('🎁 從雲湖帶回：'+new_.join('、'),5200)}
const bagAt=()=>+LF().lkAt||0;
setTimeout(receive,2600);setInterval(receive,5000);addEventListener('storage',e=>{if(e.key==='yunhu.story.v2')setTimeout(receive,500)});document.addEventListener('visibilitychange',()=>document.hidden||setTimeout(receive,600));
window.MZ_GEAR={ids:[...ids,FU],icon,head,dig,worn,show,receive};
/* 這個檔比人物晚載入：本來就戴著的，現在才畫得出來 */try{const e=myEq();if(ids.includes(e[0])){me().setAcc(e);markDirty()}mine();remotes.forEach(av=>{});window.MZ_LFSPEED&&window.MZ_LFSPEED()}catch(e){}
})();
