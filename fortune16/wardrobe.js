/* wardrobe:bag-1 */
const BagWardrobe=(()=>{
  const fields=[3,4,5,12,14];
  const can=v=>Number.isInteger(v)&&v>=0&&v<STYLES.length&&(v!==16||!!me.sp)&&styleOwned(v);
  const owned=()=>STYLES.map((_,i)=>i).filter(can);
  const fixed=v=>CoutureGift.fixed(v);
  const dyed=v=>isStyleX(v)||SilkV2.has(v);
  let trial=null,page='styles',turn=0,yaw=0,saving=0;
  const active=()=>sheetKind==="bag"&&bagTab==="wear";
  const changed=()=>trial&&fields.some(i=>trial[i]!==me.look[i]);
  function leave(){
    const reset=changed();
    trial=null;page='styles';turn=yaw=0;
    if(reset)meAv.setLook(me.look);
  }
  function savedSoon(){
    clearTimeout(saving);
    let tries=0;
    function flush(){
      if(PROF.busy&&tries++<8){saving=setTimeout(flush,600);return}
      profSave(true);
    }
    flush();
  }
  function render(styles){
    if(trial&&!can(trial[3]))leave();
    const L=trial||me.look,v=L[3],pending=changed();
    if(page==='dye'&&fixed(v))page='styles';
    const tab=(k,label)=>`<button data-act="bwPage" data-v="${k}" aria-pressed="${page===k}">${label}</button>`;
    const pick=(i,n,txt,extra='')=>`<button class="bwPick" data-act="bwPick" data-v="${i}:${n}" aria-pressed="${L[i]===n}" ${extra}>${txt}</button>`;
    const card=i=>{
      const id=i===76?'prismgown':CoutureGift.styleKey(i);
      const pic=id?`<img width="54" height="54" loading="lazy" src="${CoutureGift.icon(id)}" alt="">`:'';
      return pick(3,i,pic+'<span>'+esc(STYLES[i])+'</span>'+(me.look[3]===i?'<b aria-label="已穿上">✓</b>':''));
    };
    const section=(title,items)=>items.length?`<h4>${title}<small>${items.length}</small></h4><div class="bwGrid">${items.map(card).join('')}</div>`:'';
    const swatches=(title,i,rows)=>`<h4>${title}</h4><div class="bwColors">${rows.map(([name,col],n)=>pick(i,n,col?`<i style="background:${col}"></i>`:name,`aria-label="${name}" title="${name}"`)).join('')}</div>`;
    const palette=(title,i,cols)=>swatches(title,i,cols.map((c,n)=>[title+' '+(n+1),c]));
    let options='';
    if(page==='styles'){
      options=section('典藏服裝',styles.filter(fixed).reverse())+
              section('日常服裝',styles.filter(i=>!fixed(i)&&!dyed(i)))+
              section('服飾店',styles.filter(i=>!fixed(i)&&dyed(i)));
    }else if(page==='gear'){
      options=`<div class="bwGrid bwGear">${GEAR.map((s,i)=>pick(12,i,esc(s))).join('')}</div>`;
    }else{
      options=dyed(v)?swatches('衣服顏色',14,STYX_TINTS):palette('衣服顏色',4,OUTFIT)+palette('配色',5,ACCENT);
    }
    return `<section class="bwPanel" aria-label="服裝">
      <div class="bwBar"><div aria-live="polite"><small>${pending?'試穿中':'穿戴中'}</small><strong>${esc(STYLES[v])}</strong></div>
        <button class="chip" data-act="bwTurn" aria-label="轉身查看服裝">轉身</button>
        ${pending?'<button class="chip" data-act="bwUndo">還原</button>':''}
        <button class="primary" data-act="bwApply" ${pending?'':'disabled'}>穿上</button>
      </div>
      <div class="bwNav">${tab('styles','款式')}${fixed(v)?'':tab('dye','配色')}${tab('gear','身上配件')}</div>
      ${options}</section>`;
  }
  HANDLERS.bwPage=k=>{
    if(!active()||!['styles','dye','gear'].includes(k))return;
    page=k;openBag();sheetBody.scrollTop=0;
  };
  HANDLERS.bwTurn=()=>{
    if(active())turn=turn===0?Math.PI:0;
  };
  HANDLERS.bwPick=value=>{
    if(!active()||!/^(3|4|5|12|14):\d+$/.test(value))return;
    const [i,n]=value.split(':').map(Number),next=(trial||me.look).slice(),v=next[3];
    if(!Number.isInteger(n)||n<0||n>=LOOK_RANGE[i]||next[i]===n)return;
    if(i===3?!can(n):!can(v))return;
    if(i!==3&&i!==12&&(fixed(v)||dyed(v)!==(i===14)))return;
    next[i]=n;trial=next;
    meAv.setLook(next);openBag();
  };
  HANDLERS.bwUndo=()=>{
    if(!active())return;
    leave();openBag();sheetBody.scrollTop=0;
  };
  HANDLERS.bwApply=()=>{
    if(!active()||!changed())return;
    if(!can(trial[3])){leave();openBag();return}
    const next=me.look.slice();
    // Only outfit fields travel from a local preview to the saved player.
    for(const i of fields)next[i]=trial[i];
    const clean=sanitizeLook(next,!!me.sp);
    if(clean[3]!==next[3]||!can(clean[3])){leave();openBag();return}
    me.look=clean;draftLook=clean.slice();trial=null;
    save('mz.me',me);meAv.setLook(me.look);markDirty();savedSoon();
    openBag();toast('已穿上「'+STYLES[me.look[3]]+'」',1600);
  };
  return {active,render,owned,leave,angle:dt=>(yaw+=Math.sign(turn-yaw)*Math.min(Math.abs(turn-yaw),dt*5))};
})();
/* wardrobe:end */
