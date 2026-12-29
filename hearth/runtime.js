/* hearth-v2. Preserve every existing catalog slot. Furniture supplied by a
   housing tier has its own non-transferable IDs, never a paid inventory row. */
const HROOT="room/hearth/", HSTART=FURN.length;
const HNAMES=["晨露雛菊","草莓千層","抹茶洋菓","星夜鎏金","櫻木湯屋","珍珠潮汐"];
// Fixed save order. A theme can leave the shop without invalidating its models,
// placed copies, or the chair's existing gift controls.
const HRESERVED=new Set([3,5]);
const hShopRank=f=>f.theme*10+["fridge","sink","stove","toilet","basin","tub"].indexOf(f.hk);
const hShopNote='<p class="note">中房附雛菊衛浴三件，大房再附雛菊廚具三件。附贈家具可收起重擺，這裡可單件加購。<br>所有冰箱共用同一份庫存，添購不會增加容量。流理台和瓦斯爐可分開換色。</p>';
const HCOL=/^#[0-9a-f]{6}$/i;
const hDye=c=>typeof c==="string"&&HCOL.test(c)?c:"";
function hRegister(id,n,kind,w,h,d,p,k){
 const held=HRESERVED.has(k);
 const f={id,n,c:"hearth",hk:kind,w,h,d,p:held?0:p,k,theme:k,held,
   src:held?"reserve":"b",wall:false,small:false,top:0,hide:held};
 FURN.push(f); return f;
}
const HMODELS={};
HNAMES.forEach((n,i)=>{
 const id="fridge"+i;
 if(!i){
   const f=FURN.find(a=>a.id==="appl12");
   Object.assign(f,{n:n+"冰箱",hk:"fridge",hfile:id,theme:0,w:.84,h:1.8,d:.80});
   HMODELS[id]=f;
 }else HMODELS[id]=hRegister(id,n+"冰箱","fridge",.84,1.8,.80,7888,i);
});
HNAMES.forEach((n,i)=>HMODELS["sink"+i]=hRegister("sink"+i,n+"流理台","sink",2.30,1.32,.72,i?4800:3800,i));
HNAMES.forEach((n,i)=>HMODELS["stove"+i]=hRegister("stove"+i,n+"雙口瓦斯爐","stove",1.10,1.30,.72,i?3800:2800,i));
HMODELS.toilet=hRegister("toilet","晨露雛菊馬桶","toilet",.67,.97,.82,2400,0);
HMODELS.basin=hRegister("vanity","晨露雛菊洗手台","basin",.88,1.36,.54,2800,0);
HMODELS.tub=hRegister("tub","晨露雛菊浴缸","tub",1.79,.86,.90,4800,0);
const HKIT={};
for(const key of ["stove0","sink0","fridge0","toilet","basin","tub"]){
 const orig=HMODELS[key], hfile=orig.hfile||orig.id;
 const alias={...orig,homeKit:/^(fridge|sink|stove)/.test(key)?2:1,id:"kit_"+hfile,hfile,
  modelId:orig.id,c:"hearth",src:"house",p:0,hide:true,n:"附贈・"+(key==="fridge0"?"晨露雛菊冰箱":orig.n)};
 HKIT[orig.hk]=FURN.push(alias)-1;
}
const HTOWEL={id:"towel",hk:"wrap",h:.51,w:.36,d:.33};
const hPath=(f,ext)=>HROOT+(f.hfile||f.id)+"."+ext;
const hFree=(i,r=ST())=>Number(!!FURN[i]?.homeKit&&FURN[i].homeKit<=r.kit?.tier);
const hPaidCount=r=>r.it.reduce((n,t)=>n+!FURN[t[0]]?.homeKit,0);
const hCanTint=f=>f?.hk==="sink"||f?.hk==="stove";
const hSave=()=>{ if(!RM.visit){save("mz.bag",bag);markDirty();} };
/* HomeKit item identity is earned by the current home size. Only positions,
   storage preferences and paint are persisted. The catalog quantities under
   room.inv and all resale, donation and trading APIs stay separate. */
function hDefaults(){
 if(RK<1||!window.MZ_HM?.hearthRows)return [];
 const a=[];
 for(const [kind,x,z,ry] of window.MZ_HM.hearthRows(RK,RPL)){
   const add=(k,d=0)=>a.push([HKIT[k],x+d*Math.cos(ry),z-d*Math.sin(ry),(4-Math.round(ry*2/Math.PI))%4]);
   if(kind==="counter"){add("stove",-1.15);add("sink",.55);}
   else add(kind);
 }
 return a;
}
function hArchive(r){
 const k=r.kit;if(!k||k.v!==2||k.tier<0)return;
 const all=r.it.filter(t=>FURN[t[0]]?.homeKit);
 k.plans=k.plans||{};
 if(k.tier>0)k.plans[k.tier]=all.map(t=>t.slice());
 for(const i of Object.values(HKIT)){
   if(!hFree(i,r))continue;
   const bit=1<<(i-HKIT.stove);
   k.off=all.some(t=>t[0]===i)?(k.off&~bit):(k.off|bit);
 }
 r.it=r.it.filter(t=>!FURN[t[0]]?.homeKit);
 k.tier=-1;
}
function hPrepare(){
 const r=ST(), tier=Math.max(0,RK);
 let k=r.kit,change=!k||k.v!==2||k.tier!==tier;
 if(!k||k.v!==2)k=r.kit={v:2,tier:-1,off:0,plans:{}};
 if(k.tier!==tier){hArchive(r);k.tier=tier;}
 if(!RM.visit)for(const i of Object.values(HKIT)){
   if(Object.prototype.hasOwnProperty.call(r.inv,i)){delete r.inv[i];change=true;}
 }
 const seen=new Set();
 r.it=r.it.filter(t=>{
   const i=t?.[0],f=FURN[i];
   if(!f?.homeKit)return true;
   if(!Number.isInteger(i)||!hFree(i,r)||seen.has(i)||!Number.isFinite(t[1])||!Number.isFinite(t[2])){change=true;return false;}
   seen.add(i);return true;
 });
 if(!change)return;
 const plan=k.plans?.[tier];
 for(const d of hDefaults()){
   const i=d[0];if(seen.has(i)||(k.off&(1<<(i-HKIT.stove))))continue;
   const from=Array.isArray(plan)&&plan.find(t=>t?.[0]===i&&Number.isFinite(t[1])&&Number.isFinite(t[2]));
   const t=from?from.slice():d;
   if(hCanTint(FURN[i])&&k.paint?.[i])t[7]=hDye(k.paint[i]);
   clampIt(t);
   if(blocked(t)&&(!freeSpot(t)||blocked(t)))continue;
   r.it.push(t);
 }
 hSave();
}
function hRemember(t){
 if(!hCanTint(FURN[t[0]])||RM.visit)return;
 const k=ST().kit;
 if(k)(k.paint||(k.paint={}))[t[0]]=hDye(t[7]);
}
function hRecall(t){
 const c=hDye(ST().kit?.paint?.[t[0]]);
 if(c&&hCanTint(FURN[t[0]]))t[7]=c;
 return t;
}
function hSwapAt(n,i){
 if(RM.visit)return false;
 const s=ST(),t=s.it[n],a=t&&FURN[t[0]],b=FURN[i];
 if(!a?.hk||a.hk!==b?.hk||a===b||usedN(i)>=invN(i))return false;
 if(a.homeKit&&!b.homeKit&&hPaidCount(s)>=MAXIT)return false;
 hRemember(t);
 t[0]=i;
 if(hCanTint(a))t[7]=hDye(s.kit?.paint?.[i]);
 hSave();return true;
}
function hModel(F,gl,done,fail){
 const url=hPath(F,"glb");
 const retry=()=>{if(GL[F.id])gl.load(url+"?retry=1",done,undefined,e=>{fail(e);console.warn("廚衛模型載入失敗",url,e);if(R&&V)toast("家具載入失敗，請重新進入房間",2500)});};
 gl.load(url,done,undefined,retry);
}
function hTint(g,color){
 if(!g)return;
 const tint=hDye(color);
 g.traverse(o=>{
   if(!o.isMesh||!o.material?.name?.startsWith("Tint"))return;
   if(!o.userData.hTint){
     o.material=o.material.clone();
     o.userData.hTint=o.material.color.clone();
   }
   if(tint)o.material.color.set(tint).convertSRGBToLinear();
   else o.material.color.copy(o.userData.hTint);
 });
}
function hFreeTint(g){
 if(!g)return;
 g.traverse(o=>{if(o.userData?.hTint){o.material.dispose();delete o.userData.hTint;}});
}
function hDress(a,wrap){
 if(a._hSuit||!wrap)return;
 const hidden=new Map(), suit=wrap.clone(); suit.name="晨露雛菊浴巾";
 const hide=o=>{if(o&&!hidden.has(o)){hidden.set(o,o.visible);o.visible=false;}};
 const skin=a.hands[0].material, arms=[],legs=[];
 for(const p of a.hips.children)if(p!==a.torso)hide(p);
 for(const p of a.torso.children)if(p!==a.head)hide(p);
 for(const p of a.parts.children)if(p!==a.hips)hide(p);
 for(const p of a.head.children)if(/^hat-|^headwear/i.test(p.name))hide(p);
 hide(a.accHead);hide(a.accBack);hide(a.accBody);hide(a.accFace);
 suit.position.y=-.11; a.torso.add(suit);
 for(const side of [-1,1]){
   const arm=new T.Group(); arm.position.set(side*.163,.356,0);
   const hand=new T.Mesh(G.hand,skin);hand.position.y=-.28;
   const shoulder=new T.Mesh(G.hand,skin);shoulder.scale.setScalar(.96);
   arm.add(shoulder,new T.Mesh(G.arm,skin),hand);a.torso.add(arm);arms.push(arm);
   const leg=new T.Group(); leg.position.x=side*.085;
   const foot=new T.Mesh(G.hand,skin);foot.position.set(0,-.281,.026);foot.scale.set(1.1,.87,1.48);
   leg.add(new T.Mesh(G.leg,skin),foot);a.hips.add(leg);legs.push(leg);
 }
 a._hSuit={suit,hidden,arms,legs,hipY:a.hips.position.y,lean:a.torso.rotation.x,tilt:a.head.rotation.x};
}
function hUndress(a){
 const w=a?._hSuit;if(!w)return;
 for(const o of [w.suit,...w.arms,...w.legs])if(o.parent)o.parent.remove(o);
 for(const [o,visible] of w.hidden)o.visible=visible;
 a.hips.position.y=w.hipY;a.torso.rotation.x=w.lean;a.head.rotation.x=w.tilt;
 delete a._hSuit;
}
function hSoak(a,k,t){
 const w=a._hSuit;if(!w)return;
 for(const o of w.hidden.keys())o.visible=false;
 w.arms.forEach((arm,i)=>arm.rotation.set(-.45*k,0,(i?1:-1)*(.12+.25*k)));
 w.legs.forEach(leg=>leg.rotation.x=-1.20*k);
 a.hips.position.y=.30;
 a.torso.rotation.x=(-.08+Math.sin(t*1.8)*.009)*k;
 a.head.rotation.x=(-.04+Math.sin(t*1.14)*.02)*k;
}
/* Coordinates are in each sink’s local frame. The left half contains the bowl. */
function hSinks(){
 const L=[];
 for(const u of ST().it)if(FURN[u[0]]?.hk==="sink")L.push([u[1],u[2],-tdir(u)*Math.PI/180,u]);
 return L;
}
function hLocal(t,u){
 const [x,z,a]=u,c=Math.cos(a),s=Math.sin(a),dx=t[1]-x,dz=t[2]-z;
 const b=tdir(t)*Math.PI/180+a,cb=Math.abs(Math.cos(b)),sb=Math.abs(Math.sin(b));
 const F=FURN[t[0]],scale=kOf(t)/2;
 return [c*dx-s*dz,s*dx+c*dz,(F.w*cb+F.d*sb)*scale,(F.w*sb+F.d*cb)*scale];
}
function hFits(t,u){
 if(!u||!FURN[t[0]]?.small||FURN[t[0]].wall||hgt(t)+.90>RH)return false;
 const [x,z,w,d]=hLocal(t,u);
 return x-w>=-.00001&&x+w<=1.11001&&Math.abs(z)+d<=.32001;
}
function hSurface(t){
 if(!FURN[t[0]]?.small)return null;
 return hSinks().find(u=>hFits(t,u));
}
function hLoaded(u){
 if(FURN[u[0]]?.hk!=="sink")return false;
 const q=[u[1],u[2],-tdir(u)*Math.PI/180,u];
 return ST().it.some(t=>hFits(t,q));
}
function hMoved(t,p){
 if(!FURN[t[0]]?.small||!p)return false;
 for(const u of hSinks()){
   const q=t.slice();q[1]=p.x;q[2]=p.z;
   const [x,z,w,d]=hLocal(q,u);
   if(x<-.015||x>1.14||Math.abs(z)>.38||w>.555||d>.32)continue;
   const a=u[2],xx=Math.max(w,Math.min(1.11-w,x)),zz=Math.max(-.32+d,Math.min(.32-d,z));
   q[1]=Math.round((u[0]+xx*Math.cos(a)+zz*Math.sin(a))*20)/20;
   q[2]=Math.round((u[1]-xx*Math.sin(a)+zz*Math.cos(a))*20)/20;
   if(!hFits(q,u)){
      let cost=1e6,best;
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const b=q.slice(); b[1]+=i*.05; b[2]+=j*.05;
        const dist=(b[1]-p.x)**2+(b[2]-p.z)**2;
        if(dist<cost&&hFits(b,u)){best=b;cost=dist;}
      }
      if(!best)continue;q[1]=best[1];q[2]=best[2];
   }
   t[1]=q[1];t[2]=q[2];return true;
 }
 return false;
}
function hAutoSpot(t){
 if(!FURN[t[0]]?.small)return false;
 const p=t.slice();
 for(const u of hSinks()){
   const ca=Math.cos(u[2]),sa=Math.sin(u[2]);
   for(const dx of [0,-1,1,-2,2,-3,3,-4,4,-5,5])for(const dz of [0,-1,1,-2,2,-3,3]){
     const x=.55+.1*dx,z=.1*dz;
     t[1]=Math.round((u[0]+ca*x+sa*z)*20)/20;t[2]=Math.round((u[1]-sa*x+ca*z)*20)/20;
     if(hFits(t,u)&&!blocked(t))return true;
   }
 }
 t.splice(0,t.length,...p);return false;
}
function hPeer(a,pr,x,z){
 const bath=pr.hp===2, toilet=pr.hp===1;
 if(!bath)hUndress(a);
 if(!bath&&!toilet)return;
 if(bath){
   if(!GL.towel?.sc){if(!GL.towel)model(HTOWEL,()=>{});return;}
   hDress(a,GL.towel.sc);hSoak(a,1,performance.now()*.001);
 }else{a.legs.forEach(l=>l.rotation.x=-1.45);a.arms.forEach(l=>l.rotation.x=-.55);}
 a.root.position.set(x,bath?.047:.217,z);a.rotY=a.root.rotation.y=Number.isFinite(pr.hr)?pr.hr:0;
}
/* Keep free placement for the original decorative items. Enforce a solid
   footprint for movable kitchen and bath objects, including the former built-ins. */
function hInvalid(t,old){
 if(FURN[t[0]]?.hk||hSurface(old)||hSurface(t))return blocked(t);
 return ST().it.some(u=>FURN[u[0]]?.hk&&clash(t,u));
}
function hUndoList(layout){
 const n={};
 return layout.filter(t=>{
   const i=t?.[0],f=FURN[i];if(!f)return false;
   if(!f.hk)return true;
   n[i]=(n[i]||0)+1;
   return n[i]<=invN(i);
 });
}
