'use strict'
module.exports=function(h){
  if(h.includes('/* ny27:multi-v1 */'))return h
  function before(anchor,body){
    const halves=h.split(anchor)
    if(halves.length!==2)throw Error('NY27 recipient anchor changed: '+anchor)
    h=halves[0]+body+anchor+halves[1]
  }
  before('HANDLERS.giftList=()=>{', '/* ny27:multi-v1 */\n('+installBatchUI.toString()+')();\n')
  before('<button class="good" data-act="giftPick" data-v="all"', `<button type="button" class="good" data-act="ny27BatchOpen" style="grid-column:1/-1;display:flex;flex-direction:row;align-items:center;gap:10px;background:linear-gradient(110deg,#84261b,#491916);border-color:var(--gold);color:#fff3da"><img src="/ny27/crown.webp" alt="" width="50" height="50" style="object-fit:contain"><span style="flex:1"><span class="name" style="font-size:17px;display:block">跨年禮包・單件贈送</span><span style="font-size:13px;color:#f4d9b0">小羊頭飾、黑大衣、紅大衣、煙火燈</span></span><span aria-hidden="true" style="font-size:24px;color:var(--gold)">›</span></button>`)
  return h
}

function installBatchUI(){
  let sending=false
  const valid=id=>typeof id==='string'&&/^[a-z0-9]{6,16}$/.test(id)&&!['all','selected','online'].includes(id)
  HANDLERS.ny27BatchOpen=()=>{
    if(!me.sp)return
    if(sending)return toast('跨年禮物正在送出，請稍候。')
    window.MZ_GIFTWANT=null
    const room=new Map(),picked=new Set()
    let item='',audience='selected'
    const choices=['ny27lamp','hb_ny27','ny27noir','ny27red'].map(id=>
      `<button class="chip ny27item" type="button" data-piece="${id}" aria-pressed="false"><img width="47" height="47" src="${CoutureGift.icon(id)}" alt=""><b>${esc(CoutureGift.name(id))}</b></button>`
    ).join('')
    /* ONLINE also includes this hall's players beyond the phone's avatar draw cap. */
    for(const [id,av] of remotes)if(valid(id)&&!av.sp)room.set(id,av.name||'香客')
    if(typeof ONLINE!=='undefined')for(const [id,o] of ONLINE){
      const pr=o.pr
      if(!valid(id)||!pr)continue
      if(pr.q===1||pr.u===0)room.delete(id)
      else room.set(id,pr.n||room.get(id)||'香客')
    }
    const rows=[...room].map(([id,name])=>`<button type="button" class="chip ny27person" data-pid="${id}" aria-pressed="false"><span aria-hidden="true"></span><span><b>${esc(String(name))}</b><small>${id}</small></span></button>`).join('')
    openSheet('gift','跨年禮包・單件贈送',`
      <div id="ny27batch">
      <style>
      #ny27batch{flex:none;display:grid;gap:12px;grid-template-columns:minmax(0,1fr);line-height:1.5}
      #ny27batch button{min-height:42px;touch-action:manipulation}
      #ny27batch button:disabled{opacity:.47}
      #ny27batch .ny27item{display:flex;gap:5px;align-items:center;text-align:left;white-space:normal;line-height:1.4;font-size:14px;padding:7px 5px;min-width:0;border-radius:12px}
      #ny27batch .ny27item img{object-fit:contain;flex:none}
      #ny27batch .ny27item[aria-pressed=true],#ny27batch .aud button[aria-pressed=true]{border-color:var(--gold);background:#703626;color:#fff2cd;box-shadow:inset 0 0 0 1px var(--gold)}
      #ny27batch .aud{display:flex;gap:6px}
      #ny27batch .aud button{padding:6px 1px;flex:1;white-space:normal;font-size:14px}
      #ny27batch #ny27List{display:grid;gap:10px}
      #ny27batch .ny27pair{display:flex;gap:8px;align-items:center;justify-content:space-between}
      #ny27batch .ny27pair .secondary{flex:1;padding:9px 6px;font-size:14px}
      #ny27batch .ny27group{display:grid;gap:7px;grid-template-columns:1fr 1fr;min-width:0}
      #ny27batch .ny27person{display:flex;gap:8px;align-items:center;min-width:0;padding:9px 10px;text-align:left;border-radius:12px}
      #ny27batch .ny27person>span:first-child{display:grid;place-content:center;border:1px solid var(--gold-soft);border-radius:5px;flex:none;width:17px;height:17px}
      #ny27batch .ny27person[aria-pressed=true]>span:first-child{background:var(--gold);color:#481511}
      #ny27batch .ny27person[aria-pressed=true]>span:first-child:after{content:'✓';font-weight:800}
      #ny27batch .ny27person>span+span{min-width:0}
      #ny27batch .ny27person b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      #ny27batch .ny27person small{display:block;font-size:12px;overflow-wrap:anywhere;opacity:.86}
      #ny27batch .ny27ids{display:block;width:100%;box-sizing:border-box;resize:vertical;min-height:66px;line-height:1.35}
      #ny27batch .ny27bar{position:sticky;bottom:0;display:flex;gap:8px;padding:10px 0 4px;border-top:1px solid var(--gold-soft);background:#1c0a07;z-index:2}
      #ny27batch .ny27bar .primary{flex:1;letter-spacing:.02em;padding:10px}
      #ny27batch .ny27bar .secondary{padding:10px}
      #ny27batch .ny27small{font-size:13px;color:var(--muted)}
      #ny27batch [hidden]{display:none!important}
      @media(max-width:350px){#ny27batch .ny27group{grid-template-columns:1fr}}
      </style>
      <div><b>選一件跨年禮物</b><div class="ny27group" style="margin-top:7px">${choices}</div></div>
      <div><b>送給誰</b><div class="aud" style="margin-top:7px">
      <button type="button" class="chip" data-audience="selected">指定玩家</button>
      <button type="button" class="chip" data-audience="online">目前在線</button>
      <button type="button" class="chip" data-audience="all">全服玩家</button></div></div>
      <div class="ny27small" id="ny27Scope" role="status"></div>
      <div id="ny27List">
      <div class="group">
        <div class="ny27pair"><b>這一殿的玩家（${room.size}）</b><button type="button" class="chip" id="ny27RoomAll" ${room.size?'':'hidden'}>全選這一殿</button></div>
        ${rows?'<div class="ny27group">'+rows+'</div>':'<span class="ny27small">這一殿暫時沒有其他玩家，可在下方加入 ID。</span>'}
      </div>
      <div class="group">
        <label for="ny27Ids"><b>用玩家 ID 加入</b> <span class="ny27small">離線也可以</span></label>
        <textarea class="mail-box ny27ids" id="ny27Ids" rows="2" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="可貼上多個 ID，用逗號、空格或換行分隔"></textarea>
        <div class="ny27pair"><span class="ny27small" role="status" id="ny27Msg">每個 ID 為 6 至 16 位英數字，重複只計一次。</span><button type="button" class="chip" id="ny27Add" style="flex:none">加入名單</button></div>
        <div id="ny27Added" class="chips"></div>
      </div>
      <div class="ny27pair"><b id="ny27Count" aria-live="polite">已選 0 人</b><button type="button" class="chip" id="ny27Clear">清空名單</button></div>
      </div>
      <div class="ny27bar"><button type="button" class="secondary" id="ny27Back">← 返回</button><button type="button" id="ny27Submit" class="primary" disabled>請選擇玩家</button></div>
      </div>`)
    const root=$('#ny27batch')
    const find=id=>root.querySelector('#ny27'+id)
    const input=find('Ids'),msg=find('Msg'),send=find('Submit'),all=find('RoomAll')
    const active=()=>me.sp&&!sending&&sheetKind==='gift'&&root===$('#ny27batch')
    const roomButtons=root.querySelectorAll('[data-pid]')
    const pieces=root.querySelectorAll('[data-piece]'), scopes=root.querySelectorAll('[data-audience]')
    const who=()=>audience==='online'?'目前在線的所有玩家':audience==='all'?'全服玩家（14 天內可領取）':'指定的 '+picked.size+' 位玩家'
    const ready=()=>!!item&&(audience!=='selected'||picked.size>0&&!tokens().length)
    for(const b of pieces)b.onclick=()=>{if(active()){item=b.dataset.piece;draw()}}
    for(const b of scopes)b.onclick=()=>{if(active()){audience=b.dataset.audience;draw()}}
    const tokens=()=>input.value.toLowerCase().split(/[\s,，、;；]+/u).filter(Boolean)
    const allRoom=()=>[...room.keys()].every(k=>picked.has(k))
    function draw(){
      for(const b of roomButtons)b.setAttribute('aria-pressed',String(picked.has(b.dataset.pid)))
      all.textContent=allRoom()?'取消全選':'全選這一殿'
      const added=[...picked].filter(id=>!room.has(id))
      find('Added').innerHTML=added.map(id=>`<button type="button" class="chip" data-remove="${id}" aria-label="移除 ${id}">${id} ×</button>`).join('')
      find('Added').hidden=!added.length
      find('Count').textContent='已選 '+picked.size+' 人'
      find('Clear').disabled=!picked.size&&!input.value
      find('Add').disabled=!tokens().length
      for(const b of pieces)b.setAttribute('aria-pressed',String(item===b.dataset.piece))
      for(const b of scopes)b.setAttribute('aria-pressed',String(audience===b.dataset.audience))
      find('List').hidden=audience!=='selected'
      find('Scope').textContent=audience==='selected'?'可選一人或多人，也能貼上離線玩家的 ID。':audience==='online'?'只發給按下確認時，全服正在連線的玩家。':'全服玩家在 14 天內上線即可領取，已擁有的人不會重複收到。'
      send.disabled=sending||!ready()
      send.textContent=sending?'送出中…':!item?'請先選一件禮物':!ready()?(tokens().length?'請先加入 ID':'請選擇玩家'):'贈送'+CoutureGift.name(item)
    }
    function note(text,bad=false){
      msg.textContent=text
      msg.style.color=bad?'#ffad92':''
      input.setAttribute('aria-invalid',String(bad))
    }
    const help=msg.textContent
    input.oninput=()=>{note(help);draw()}
    find('Add').onclick=()=>{
      if(!active())return
      const ids=tokens(),bad=ids.filter(id=>!valid(id))
      if(bad.length){note('ID 格式有誤，請檢查「'+bad[0].slice(0,22)+'」。本次尚未加入。',true);input.focus();return}
      const n=picked.size
      for(const id of ids)picked.add(id)
      input.value=''
      note('加入 '+(picked.size-n)+' 人，略過 '+(ids.length-picked.size+n)+' 筆重複 ID。')
      draw()
    }
    find('Added').onclick=e=>{
      const b=e.target.closest('button[data-remove]')
      if(!active()||!b)return
      picked.delete(b.dataset.remove);note(help);draw()
    }
    for(const b of roomButtons)b.onclick=()=>{
      if(!active())return
      const id=b.dataset.pid
      if(room.has(id)){if(picked.has(id))picked.delete(id);else picked.add(id)}
      note(help);draw()
    }
    all.onclick=()=>{
      if(!active())return
      const remove=allRoom()
      for(const id of room.keys())if(remove)picked.delete(id);else picked.add(id)
      note(help);draw()
    }
    find('Clear').onclick=()=>{if(active()){picked.clear();input.value='';note(help);draw()}}
    find('Back').onclick=()=>{if(active())HANDLERS.giftList()}
    send.onclick=async()=>{
      if(!active()||!ready()||!CoutureGift.nyNames.has(item))return
      const pids=audience==='selected'?[...picked]:[]
      if(!pids.every(valid))return
      const sample=pids.slice(0,6).map(id=>room.has(id)?room.get(id)+'（'+id+'）':id).join('、')
      if(!confirm('確定只送「'+CoutureGift.name(item)+'」給'+who()+'？每人一件，已擁有的人不會重複收到。'+(sample?'\\n\\n'+sample+(pids.length>6?' 等 '+pids.length+' 人':''):'')))return
      const target=audience==='selected'?{to:'selected',pids}:{to:'all',online:audience==='online'}
      sending=true
      draw()
      for(const el of root.querySelectorAll('button,textarea'))el.disabled=true
      let ok=false
      try{ok=await ny27SendGroup(item,target)}catch(_){toast('送禮結果尚未確認，請稍後查看。')}
      finally{
        sending=false
        if(active()){
          if(ok)item=''
          for(const el of root.querySelectorAll('button,textarea'))el.disabled=false
          draw()
          if(ok)root.scrollIntoView?.({block:'start'})
        }
      }
    }
    draw()
  }
}
