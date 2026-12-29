  const hPalette=["#fff0ce","#e5a99e","#a7c7ad","#668f9b","#223d60","#baa6d6","#ad7654","#514445"];
  function hPickHTML(c){
    const v=hDye(c)||"#fff0ce";
    return '<div class="rm-row" style="flex-wrap:wrap;gap:6px"><label style="display:flex;align-items:center;gap:6px">櫃體顏色 <input id="hColor" aria-label="自訂櫃體顏色" type="color" value="'+v+'" style="width:39px;height:34px"></label>'+
      hPalette.map(q=>'<button data-hc="'+q+'" aria-label="套用顏色 '+q+'" style="width:31px;height:31px;min-width:31px;border-radius:50%;background:'+q+';border:2px solid #fff8"></button>').join("")+
      '<button class="shx-btn alt" id="hReset">原色</button></div>';
  }
  function hPickBind(change){
    const c=$r("#hColor");if(!c)return;
    c.oninput=()=>change(c.value);c.onchange=hSave;
    for(const b of $r("#rP").querySelectorAll("[data-hc]"))b.onclick=()=>{change(c.value=b.dataset.hc);hSave();};
    $r("#hReset").onclick=()=>{change("");c.value="#fff0ce";hSave();};
  }
  function hOptions(t){
    const F=FURN[t[0]];
    if(!F?.hk)return "";
    const opt=FURN.map((f,i)=>{
      if(F.hk!==f.hk||f.homeKit&&!hFree(i))return "";
      const current=i===t[0], have=invN(i), free=have>usedN(i);
      if(f.held&&!current&&!have)return "";
      return '<option value="'+i+'"'+(current?' selected':free?'':' disabled')+'>'+f.n+(current||free?'':have?'（已擺出）':'（家具行）')+'</option>';
    }).join("");
    return '<div class="rm-row" style="flex-wrap:wrap;gap:6px"><label style="font-size:14px;display:flex;gap:6px;align-items:center">替換款式<select id="hSwap" style="font-size:15px;padding:6px;max-width:56vw">'+opt+'</select></label>'+
    (F.hk==="stove"&&RM.cookBtn?'<button class="shx-btn alt" id="hCook">下廚</button>':'')+
    (F.hk==="fridge"?'<button class="shx-btn alt" id="hIce">打開冰箱</button>':'')+
    (F.homeKit?'<small>房屋附贈，收起可再擺，不能出售</small>':'')+'</div>';
  }
  function hChoose(n){
    if(RM.visit)return;
    const t=ST().it[n];
    endAct();tab="u";sel=t?n:-1;fcat="own";fkind="hearth";
    pick=t?t[0]:FURN.findIndex((f,i)=>f.hk&&invN(i)>0);
    if(pick<0){fcat="shop";pick=HSTART;}
    furnSel(sel);draw();
  }
  function hOpen(F,n){
    if(F.hk==="fridge"||F.id==="old04"){
      if(RM.visit){toast("只有屋主可以打開冰箱",1800);return true;}
      if(typeof window.MZ_FRIDGE!=="function"){toast("冰箱還在準備，請稍後再試",1800);return true;}
      document.body.classList.add("sheet-top");
      try{window.MZ_FRIDGE();}catch(e){document.body.classList.remove("sheet-top");console.warn("fridge",e);}
      return true;
    }
    if(F.hk==="stove"){
      if(!RM.visit&&RM.cookBtn){document.body.classList.add("sheet-top");try{RM.cookBtn();}catch(e){document.body.classList.remove("sheet-top");console.warn("cook",e);}}
      return true;
    }
    if(F.hk==="sink"){
      if(!RM.visit)hChoose(n);
      return true;
    }
    if(F.hk==="basin"){
      fx(W2(grpOf(n),0,.92,0),["🫧","💧"],5,{s:.125,r:.15,up:.22});
      return true;
    }
    return false;
  }
  function hCounterPoint(e,t){
    const p=floorAt(e);
    if(!FURN[t[0]].small)return p;
    const hit=D.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-.9),new T.Vector3());
    const test=t.slice();
    if(!hMoved(test,hit))return p;
    return {x:test[1]-drag.ox,z:test[2]-drag.oz};
  }
  function hBound(t){
    return hLoaded(t)&&(toast("先移開台面上的小物，就能移動或收起流理台",2200),true);
  }
