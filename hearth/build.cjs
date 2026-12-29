"use strict";
if(process.env.CF_WORKERS_BRANCH && process.env.CF_WORKERS_BRANCH!=="main")process.exit(0);
/* Run after all five stock builds, in the project root. Operates only on build outputs. */
const fs=require("node:fs"), path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(p,"utf8"),client="public/index.html",homes="public/v35/town/homes.js";
let h=read(client),g=read(homes);
const stamp="/* hearth-v2.";
if(h.includes(stamp)&&g.includes("hearthRows:"))process.exit(0);
if(!h.includes("// cozy-v1.")||!h.includes("/* hair-c6:gift-only */"))throw Error("請在五段既有組裝後執行，確認未跳過 cozy 或 hair-c6。");
function sub(s,key,value,count=1){
 const a=s.split(key);if(a.length!==count+1)throw Error("Hearth anchor changed ("+(a.length-1)+"/"+count+"): "+key.slice(0,110));
 return a.join(value);
}
const H=(...a)=>h=sub(h,...a),G=(...a)=>g=sub(g,...a);
const start=h.indexOf("ROOMX=(()=>{"), stop=h.indexOf("const LAMPM={};",start);
if(start<0||stop<=start)throw Error("ROOMX not found");
const ids=vm.runInNewContext(h.slice(start,stop)+"return FURN.map(f=>f.id);})();",{window:{}},{timeout:3000});
if(ids.length!==480||ids.at(-1)!=="lamp08"||ids.some(id=>/^(fridge|sink|stove|toilet|vanity|tub|towel)/.test(id)))throw Error("Furniture catalog changed. Append after the last live ID before releasing.");

/* Keep the original fixture renderer available for legacy consumers. */
G("function roomParts(k,paper,hi,pl){","function roomParts(k,paper,hi,pl,hearth=false){");
G("for(const [f,x,z,r] of t.fix)at(","if(!hearth)for(const [f,x,z,r] of t.fix)at(");
G("roomParts,roomBlocks,roomRects,","roomParts,roomBlocks,roomRects,hearthRows:(k,pl)=>{const a=geo(k,pl);return a.fix.map(([f,x,z,r])=>[f,x-a.w/2,z-a.d/2,r]);},");
G("const roomBlocks=(k,pl)=>","const roomBlocks=(k,pl,hearth=false)=>");
G("for(const [f,x,z,r,hw,hd] of t.fix){","if(!hearth)for(const [f,x,z,r,hw,hd] of t.fix){");
H("RBLK=window.MZ_HM.roomBlocks(k);","RBLK=window.MZ_HM.roomBlocks(k,null,true);");
H("RBLK=window.MZ_HM.roomBlocks(RK,a);","RBLK=window.MZ_HM.roomBlocks(RK,a,true);");
H("town/homes.js?v=h13","town/homes.js?v=h13-hearth2");
H('file==="town/homes"?"h12"','file==="town/homes"?"h13-hearth2"');
H('f==="town/homes.js"?"?v=h13"','f==="town/homes.js"?"?v=h13-hearth2"');
H("window.MZ_HM.roomParts(RK,D.wm,INHI,RPL)","window.MZ_HM.roomParts(RK,D.wm,INHI,RPL,true)");
H('if(mine){ const s0=ST(); const far0=', 'if(mine){ const s0=ST(); if(s0.kit?.v===2&&s0.kit.tier!==Math.max(0,RK))hArchive(s0); const far0=');
H('lampsOn(); const D=build(), s=ST();','hPrepare();lampsOn(); const D=build(), s=ST();');
H('apply(); furnDraw(-1);','apply(); furnDraw(-1); if(s.it.some(t=>FURN[t[0]]?.hk==="tub"))model(HTOWEL,()=>{});');
H("const LAMPM={};",read(path.join(__dirname,"runtime.js"))+"\nconst LAMPM={};");
H("const FTYPE=[",'const FTYPE=[["hearth","廚房與衛浴"],');
H("const FCAT=[",'const FCAT=[["hearth","廚房與衛浴"],');
H('FCAT.filter(c=>c[0]!=="lamp"', 'FCAT.filter(c=>c[0]!=="hearth"&&c[0]!=="lamp"');
H("const ftype=F=>F._ft", 'const ftype=F=>F.hk?"hearth":F._ft');
H('i<moonHome59||FURN[i]?.c==="lamp"', 'i<moonHome59||FURN[i]?.c==="lamp"||FURN[i]?.c==="hearth"');
/* Keep the two reserved sets out of shop, phone orders and prize catalogs.
   The chair's direct gift list still includes all actual furniture, never the aliases. */
H('f.c===ck&&!f.hide?["furn"+i,f.n]', '(f.hk?"hearth":f.c)===ck&&(!f.hide||f.held&&me.sp)?["furn"+i,f.n]');
H('if(F&&F.gift)return; add(/^cozy/', 'if(F&&(F.gift||F.held))return; add(/^cozy/');
H('const sheet=F=>F.c==="noel"?box(fPic26(F))','const sheet=F=>F.hk||F.c==="noel"?box(fPic26(F))');
H('if(!F||F.src!=="b")return;if(invN(pick)', 'if(!F||F.hide||F.src!=="b")return;if(invN(pick)');
H('ftype(FURN[j])===FS_CAT).sort((a,b)=>','ftype(FURN[j])===FS_CAT).sort((a,b)=>FS_CAT==="hearth"?hShopRank(FURN[a])-hShopRank(FURN[b]):');
H('${cats.map(tab).join("")}</div>`+list.map(j=>','${cats.map(tab).join("")}</div>${FS_CAT==="hearth"?hShopNote:""}`+list.map(j=>');
H('${n?`家裡有 ${n} 件`:"家裡還沒有"}','${f.hk&&f.theme===0?`另購 ${n} 件`:n?`家裡有 ${n} 件`:"家裡還沒有"}');
H("const invN=i=>FURN[i]?.gift?", "const invN=i=>FURN[i]?.homeKit?hFree(i):FURN[i]?.gift?");
H("maxOwn=F=>F&&ftype(F)", "maxOwn=F=>F?.homeKit?1:F&&ftype(F)");
H('if(!FURN[i]||FURN[i].gift||FURN[i].src==="noel")','if(!FURN[i]||FURN[i].homeKit||FURN[i].gift||FURN[i].src==="noel")');
H('RM.grantId=id=>{if((id.startsWith("hanami")','RM.grantId=id=>{if(id.startsWith("kit_")||(id.startsWith("hanami")');
H('RM.freeN=id=>{if((id.startsWith("hanami")','RM.freeN=id=>{if(id.startsWith("kit_")||(id.startsWith("hanami")');
H('RM.ownId=id=>{ if(id.startsWith("cozy"))','RM.ownId=id=>{ if(id.startsWith("kit_"))return hFree(fidx(id))>0;if(id.startsWith("cozy"))');
H('!FURN[j].hide&&(!FURN[j].gift||invN(j)>0)', '(FURN[j].homeKit||FURN[j].held?invN(j)>0:!FURN[j].hide)&&(!FURN[j].gift||invN(j)>0)');
/* Home kit aliases are hidden from general catalogs, gift and town donation
   pickers. Only the entitled owner's room offers storage and placement. */
H('!t&&F&&!F.hide?', '!t&&F&&(!F.hide||(F.homeKit||F.held)&&have)?');
H('o.n>0&&o.i<moonHome59', 'o.n>0&&(o.i<moonHome59||o.f.c==="hearth"&&!o.f.homeKit)');
H('if(s.it.length>=MAXIT){','if(!F.homeKit&&hPaidCount(s)>=MAXIT){');
H('現在 ${s.it.length} 件','現在 ${hPaidCount(s)} 件，房屋附贈另計');
H('s.it.push(t); lampsOn(); sel=s.it.length-1;', 'hRecall(t);s.it.push(t); if(F.hk==="tub")model(HTOWEL,()=>{});lampsOn(); sel=s.it.length-1;');
H("function model(F,cb){ let m=GL[F.id];", "function model(F,cb){ if(F.homeKit)F=FURN[fidx(F.modelId)];let m=GL[F.id];");
H('RM.selT=n=>{ tab="u"; sel=n;','RM.selT=n=>{ if(RM.visit)return;endAct();tab="u"; sel=n;if(ST().it[n])pick=ST().it[n][0];');

H("const fThumb=f=>",'const fThumb=f=>f.hk?hPath(f,"webp"):');
H('if(f.c==="noel")return cb(fThumb(f))','if(f.hk||f.c==="noel")return cb(fThumb(f))');
H('f.c==="noel"?";background-size:cover','f.hk||f.c==="noel"?";background-size:cover',2);
H('if(!F.gift&&!o.userData.km)','if(!F.hk&&!F.gift&&!o.userData.km)');
H('if(F.src==="hill59"){\n   if(F.node==="RockMoon")','if(F.hk){hModel(F,gl,done,fail);return;}\n if(F.src==="hill59"){\n   if(F.node==="RockMoon")');
H('k=F.h/Math.max(sz.y,1e-6); const wrap=', 'k=F.hk?(F.hk==="fridge"?Math.min(1,.84/sz.x,.80/sz.z,1.80/sz.y):1):F.h/Math.max(sz.y,1e-6); const wrap=');
H('wrap.add(sc); m.sc=wrap; m.w.splice(0).forEach(f=>{ try{ f(wrap);','if(F.hk&&F.hk!=="fridge")sc.position.set(0,0,0);wrap.add(sc); m.sc=wrap; m.w.splice(0).forEach(f=>{ try{ f(wrap);');
H("cozyRelease(D);while(D.fg.children.length)","hFreeTint(D.fg);cozyRelease(D);while(D.fg.children.length)",2);
H('else g.add(sc.clone()); g.userData.ready=1;', 'else g.add(sc.clone()); if(F.hk==="sink"||F.hk==="stove")hTint(g,t[7]);g.userData.ready=1;');


H("if(!F.small) return 0; let y=0;", "if(!F.small) return 0;if(hSurface(t))return .90; let y=0;");
H("const ay=restY(a), by=restY(b);",`
  if(A.hk==="sink"&&B.small&&hFits(b,[a[1],a[2],-tdir(a)*Math.PI/180]))return false;
  if(B.hk==="sink"&&A.small&&hFits(a,[b[1],b[2],-tdir(b)*Math.PI/180]))return false;
  const ay=restY(a), by=restY(b);`);
H("const ACT={k:\"\",n:-1,ph:",read(path.join(__dirname,"room.js"))+'\n  const ACT={k:"",n:-1,ph:');
H('const t=its()[n], F=t&&FURN[t[0]], g=grpOf(n); if(!F||!g) return; const kd=kindOf(F);',`
    const t=its()[n], F=t&&FURN[t[0]], g=grpOf(n); if(!F||!g)return;
    if(hOpen(F,n))return;
    const kd=F.hk==="toilet"?"seat":F.hk==="tub"?"tub":kindOf(F);
    if(F.hk&&!g.userData.ready){toast("家具還在準備，請稍後再試",1700);return;}
    if(kd==="tub"&&!GL.towel?.sc){model(HTOWEL,()=>{});toast("浴巾還在準備，請稍後再試",1700);return;}`);
H('if(F.id==="appl12"&&window.MZ_FRIDGE&&!RM.visit){ document.body.classList.add("sheet-top"); try{ window.MZ_FRIDGE(); }catch(e){ console.warn("fridge",e); } return; }','');
H("const C=kd===\"bed\"?",`const C=kd==="tub"?[W2(g,-.17,0,.75),W2(g,-.17,0,-.75),W2(g,.24,0,.75),W2(g,.24,0,-.75),W2(g,-1.18,0,0),W2(g,1.18,0,0)]:kd==="bed"?`);
H("const cand=C.filter(inRoom).map(p=>({p,r:walkPath(av.pos.x,av.pos.y,p.x,p.z,n)}));","const cand=C.filter(p=>inRoom(p)&&(!F.hk||standOK(p.x,p.z))).map(p=>({p,r:walkPath(av.pos.x,av.pos.y,p.x,p.z,F.hk?-1:n)}));");

H('if(ACT.k==="seat"){ g.updateMatrixWorld(true);',`if(ACT.k==="tub"){
      if(!GL.towel?.sc){ACT.k="";ACT.ph="";return;}
      hDress(av,GL.towel.sc);
      P.p1=W2(g,-.18,.047,0);P.r1=g.rotation.y+Math.PI*.35;
    }else if(F.hk==="toilet"){
      P.p1=W2(g,0,.217,.10);P.r1=g.rotation.y;
    }else if(ACT.k==="seat"){ g.updateMatrixWorld(true);`);
H('const finish=()=>{ quiltFree(ACT.q);','const finish=()=>{ hUndress(av);quiltFree(ACT.q);');
H('av.root.position.lerpVectors(P.p0,P.p1,k);',`av.root.position.lerpVectors(P.p0,P.p1,k);
    if(ACT.k==="tub"){
      hSoak(av,k,ACT.t);
      av.root.position.y+=Math.sin(Math.PI*k)*.63+(ACT.ph==="on"?.008*Math.sin(ACT.t*1.75):0);
    }`);
H('ACT.b+=dt/(ACT.k==="bed"?.75:.5);','ACT.b+=dt/(ACT.k==="tub"?.98:ACT.k==="bed"?.75:.5);');
H('ACT.b-=dt/.5;','ACT.b-=dt/(ACT.k==="tub"?.95:.5);');
H('ACT.k==="bed"?"🌅 起床":"🧍 站起來"', 'ACT.k==="bed"?"🌅 起床":ACT.k==="tub"?"起身換回原裝":"🧍 站起來"');
H('o.dispose=()=>{if(RM.craft59)','o.dispose=()=>{hUndress(av);if(RM.craft59)');
H("av.root.position.z,r:av.rotY}; try{ peerTick", 'av.root.position.z,r:av.rotY,hp:ACT.ph==="on"?(ACT.k==="tub"?2:FURN[its()[ACT.n]?.[0]]?.hk==="toilet"?1:0):0}; try{ peerTick');
H('hr:RP?+RP.r.toFixed(1):0,v:1,','hr:RP?+RP.r.toFixed(1):0,hp:RP?.hp||0,v:1,');
H('pr.hm,pr.hx,pr.hz,JSON.stringify', 'pr.hm,pr.hx,pr.hz,pr.hp,JSON.stringify');
H('a.root.position.y=0; });\n  RPA.forEach', 'a.root.position.y=0;hPeer(a,pr,x,z); });\n  RPA.forEach');

H('s.it=p.filter(t=>FURN[t[0]])','s.it=hUndoList(p)');
H('s2.it=p2.filter(t=>FURN[t[0]])','s2.it=hUndoList(p2)');
H('d0=RD; RW=t.w; RD=t.d; try{ q.it=', 'd0=RD;if(q.kit?.tier!==k)hArchive(q); RW=t.w; RD=t.d; try{ q.it=');
H('o[k]=r[k]; return JSON.stringify(o);', 'o[k]=r[k]; if(r.kit?.v===2)o.kit={v:2,tier:r.kit.tier,off:r.kit.off|0}; return JSON.stringify(o);');
H('clampIt(t); if(onWall(t)&&!freeSpot(t)){ s.it.splice(s.it.indexOf(t),1);', 'const prev=t.slice();clampIt(t); if((onWall(t)||((prev[1]!==t[1]||prev[2]!==t[2])&&hInvalid(t,prev)))&&!freeSpot(t)){ s.it.splice(s.it.indexOf(t),1);');
H('s2.prev=s2.it; s2.it=[];', 'endAct();s2.it.forEach(hRemember);s2.prev=s2.it; s2.it=[];');
H('const p2=s2.prev;', 'endAct();const p2=s2.prev;');
H('const n=shuffleRoom(); redo();','endAct();const n=shuffleRoom(); redo();');
H('const own={}; FURN.forEach((f,i)=>', 'const kept=s.it.filter(t=>FURN[t[0]]?.hk||hSurface(t)); const own={}; FURN.forEach((f,i)=>');
H('if(!f.hide&&(!f.gift||invN(i)>0)&&(s.inv[i]|0)>0)', 'if(!f.hide&&!f.hk&&(!f.gift||invN(i)>0)&&(s.inv[i]|0)>kept.filter(t=>t[0]===i).length)');
H('const it=[], rects=[[DX-.65,', 'const it=kept.map(t=>t.slice()), rects=[[DX-.65,');
H('const free=(x0,x1,z0,z1,m)=>','for(const t of it){const [a,b]=foot(t);rects.push([t[1]-a,t[1]+a,t[2]-b,t[2]+b,t[0],t[3]]);}const free=(x0,x1,z0,z1,m)=>');
H('s.it=it.slice(0,MAXIT); lampsOn();','s.it=it.slice(0,MAXIT+it.filter(t=>FURN[t[0]]?.homeKit).length); lampsOn();');
/* Legacy appearance codes have only 6-bit XZ and no dye or room tier.
   Keep the local objects instead of serializing truncated coordinates. */
H('return ST().it.slice(0,CODEIT).map(t=>(t[0]>>8)&3);','return ST().it.filter(t=>t[0]<HSTART).slice(0,CODEIT).map(t=>(t[0]>>8)&3);');
H('const pack0=()=>{ const s=ST();', 'const pack0=()=>{ const r=ST(),s={...r,it:r.it.filter(t=>t[0]<HSTART)};');
H('o={...o,prev:local.prev,','o={...o,kit:local.kit,prev:local.prev,');
H('o.it=o.it.filter(t=>{const i=t[0]; if(FURN[i]?.gift)', 'o.it=o.it.filter(t=>{const i=t[0]; if(i>=HSTART)return false;if(FURN[i]?.gift)');
H('Object.assign(s,o); s.v=2;', 'o.it=o.it.concat(local.it.filter(t=>t[0]>=HSTART)); Object.assign(s,o); s.v=2;');
H('s.it.forEach(t=>{ inv[t[0]]=Math.max(', 's.it.forEach(t=>{if(t[0]>=HSTART)return; inv[t[0]]=Math.max(');
H('點房間裡的東西：床可以睡覺、椅子可以坐、衣櫃可以換衣服、燈可以開關。','點馬桶坐下、浴缸泡澡、冰箱存魚、瓦斯爐下廚。所有冰箱共用容量。');
H('<button class="shx-btn alt" id="lLamp">','<button class="shx-btn alt" id="hKitchen">廚房與衛浴</button><button class="shx-btn alt" id="lLamp">');
H('$r("#lLamp").onclick=toggleWall;', '$r("#lLamp").onclick=toggleWall; $r("#hKitchen").onclick=()=>hChoose(-1);');
H('主人的家具不能動。</p>`; return;', '主人的家具不能動。</p>`+((ACT.k&&ACT.ph!=="go")?\'<button class="shx-btn" id="hUp">起身</button>\':""); if($r("#hUp"))$r("#hUp").onclick=getUp; return;');
H('if(tab==="u") endAct(); sel=-1;', 'if(tab==="u"||tab==="p") endAct(); sel=-1;',2);
H('      ${FURN[t[0]].wall?`<div class="rm-sl">',`      \${hOptions(t)}\${hCanTint(FURN[t[0]])?hPickHTML(t[7]):""}
      \$\{FURN[t[0]].small&&hSinks().length?'<div class="rm-row"><button class="shx-btn alt" id="hPlace">放上流理台</button></div>':""}
      \$\{FURN[t[0]].wall?\`<div class="rm-sl">`);
H('const off=$r("#uOff"); if(off) off.onclick=()=>keepSl(()=>{ s.it.splice(sel,1);',`
    if(t){
      const swap=$r("#hSwap");
      if(swap)swap.onchange=()=>{
        if(!hSwapAt(sel,+swap.value)){swap.value=t[0];toast("款式無法替換，請確認庫存及擺放數量",2200);return;}
        pick=t[0];furnDraw(sel);draw();
      };
      const open=$r("#hCook")||$r("#hIce");
      if(open)open.onclick=()=>hOpen(FURN[t[0]],sel);
      hPickBind(c=>{t[7]=hDye(c);hTint(D.fg.children[sel],t[7]);hRemember(t);});
      const btn=$r("#hPlace");if(btn)btn.onclick=()=>{
        if(!hAutoSpot(t)){toast("流理台右側沒有足夠的空間",2200);return;}
        hSave();furnSel(sel);toast("已放上流理台右側",1600);
      };
    }
    const off=$r("#uOff"); if(off) off.onclick=()=>keepSl(()=>{ if(hBound(t))return;hRemember(t);pick=t[0];s.it.splice(sel,1);`);
H('const setDir=a=>{ const old=t.slice();','const setDir=a=>{if(hBound(t))return false; const old=t.slice();');
H('if(false&&blocked(t)){ t.splice(0,t.length,...old);','if(hInvalid(t,old)){ t.splice(0,t.length,...old);',2);
H('drag.it=h; try{ const P=', 'drag.it=h;drag.orig=its[h].slice();drag.locked=hLoaded(its[h]); try{ const P=');
H('if(!t||drag.mv<=6) return; if(FURN[t[0]].wall)', 'if(!t||drag.mv<=6||drag.locked) return; if(FURN[t[0]].wall)');
H('else { const p=floorAt(e); if(p){ if(!tryMove(t,()=>{ t[1]=p.x+drag.ox;', 'else { const p=hCounterPoint(e,t); if(p){ if(!tryMove(t,()=>{ t[1]=p.x+drag.ox;');
H('if(d.it>=0){ save("mz.bag",bag); const t=ST().it[d.it];',`if(d.it>=0){
        const t=ST().it[d.it];if(d.locked&&d.mv>6){if(t)hBound(t);return;}
        if(t&&d.mv>6&&d.orig&&hInvalid(t,d.orig)){
          t.splice(0,t.length,...d.orig); furnSel(sel);selFlash();toast("空間不足，已放回原位",1800);return;
        }
        save("mz.bag",bag);`);
H('tl.addEventListener("pointerdown",e=>{ PZ.set', `const hCancel=()=>{
    if(drag?.it>=0&&drag.orig){
       const t=ST().it[drag.it];
       if(t){t.splice(0,t.length,...drag.orig);furnSel(sel);}
       const p=$r("#rP");if(p){p.style.opacity="";p.style.pointerEvents="";}
    }
    drag=null;
  };
  tl.addEventListener("pointerdown",e=>{ PZ.set`);
H('rz0=RZ; drag=null;', 'rz0=RZ; hCancel();');
H('if(drag&&drag.rug) commit(); drag=null;', 'if(drag&&drag.rug) commit(); hCancel();');
new vm.Script(g);
const chunk=h.slice(h.indexOf("ROOMX=(()=>{"),h.indexOf("/*ROOM>>*/"));
new vm.Script(chunk);
fs.writeFileSync(homes,g);fs.writeFileSync(client,h);
console.log("Hearth — updated ROOMX + homes, preserved "+ids.length+" slots.");
