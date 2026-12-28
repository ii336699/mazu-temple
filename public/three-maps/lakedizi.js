/* 青竹笛。雲湖手持和吹奏共用同一份模型，聲音和吹奏動作仍由原本的 FluteKit 管理。 */
window.LakeDizi = (() => {
  'use strict';
  const url=(window.MZ_FLUX?'three-maps/':'')+'models/treasures/10_BambooDizi.glb';
  const states=new WeakMap();
  let enabled=false, source, pending, retryAt=0;
  function load() {
    if(!pending) {
      pending=Promise.resolve().then(()=>new THREE.GLTFLoader().loadAsync(url)).then(({scene})=>{
        if(!scene.getObjectByProperty('isMesh',true))throw Error(url);
        source=scene;
        return scene;
      }).catch(error=>{
        pending=null; retryAt=performance.now()+6000;
        console.warn('青竹笛模型讀取失敗，暫時保留原造型',error);
        return null;
      });
    }
    return pending;
  }
  function model(mask) {
    const item=source.clone();
    item.name='雲湖 · 青竹笛';
    item.traverse(o=>{
      o.layers.mask=mask;
      if(o.isMesh)o.castShadow=!!(mask&32);
    });
    return item;
  }
  // KIT.lip 會以吹孔為中心把 +Y 轉向角色左側。新笛沿 X，吹孔在 +0.203 m。
  // 網路較慢時，原本的竹笛先照常顯示。
  async function dress(fl) {
    if(!await load())return;
    const item=model(fl.layers.mask);
    item.rotation.z=-Math.PI/2;
    item.position.set(.015,.203,-.010); // 補償新笛的管徑，讓上緣貼在下唇。
    fl.add(item);
    fl.userData.f.visible=false;
  }
  // 小鎮用同一支笛在手和嘴邊切換。把竹管裝在原本的 f 上，保留工具組的 f 和 t。
  async function dressTown(g,glow) {
    const f=g.userData.f;
    if(!f||!await load()||f.parent!==g)return;
    const item=model(g.layers.mask);
    item.rotation.z=-Math.PI/2;
    item.position.set(.015,.303,-.010); // KIT.lip 會把 f 往下移 0.10 m
    item.traverse(o=>{
      if(!o.isMesh)return;
      o.userData.noMerge=1;
      o.userData.shared=1;
      if(glow)o.material=glow(o.material);
    });
    for(const child of f.children)child.visible=false;
    f.add(item);
  }
  function update(G,u) {
    const d=G.userData, playing=!!window.LakeStory?.flute?.on;
    let state=states.get(u);
    if(!enabled&&!state)return;
    const arm=u.J.armR;
    if(!enabled) {
      if(state.grip) {
        arm.remove(state.grip);
        if(arm.rotation.z===.26)arm.rotation.z=u.a[3];
        state.grip=null;
      }
      if(!u.hid&&!playing) {
        if(state.was)u.hold.forEach((m,i)=>{m.visible=state.was[i]});
        states.delete(u);
      }
      return;
    }
    const busy=playing||u.hid||d.fly||d.fish>0||d.push>0||d.cover>0||d.lift>0||
      d.hop>0||d.point>0||d.wave>0||d.shy>0||d.bow>0||d.sleep;
    if(!state) {
      if(busy)return;
      state={}; states.set(u,state);
    }
    if(!state.grip) {
      if(busy)return;
      if(!source) {
        if(!state.wait&&performance.now()>=retryAt) {
          state.wait=true;
          load().then(src=>{
            state.wait=false;
            if(src&&enabled&&G.parent&&G.userData.body?.userData===u)update(G,u);
          });
        }
        return;
      }
      const item=model(arm.layers.mask), grip=new THREE.Group();
      grip.name='青竹笛握點'; grip.layers.mask=arm.layers.mask;
      // 掌心位於肩關節下方 28 公分，靠指側握住竹管，穗子向外。
      grip.position.set(.026,-.28,0);
      item.position.x=-.07;
      grip.add(item);arm.add(grip);
      state.grip=grip; state.was=u.hold.map(m=>m.visible);
    }
    // lakeme 的忙碌狀態解除時會重新顯示小鎮手持物，避免兩件疊在一起。
    for(const m of u.hold)m.visible=false;
    state.grip.visible=!busy;
    if(busy)return;
    // 走路時腕部補償前後擺動，讓笛尾避開衣服。
    const swing=arm.rotation.x;
    arm.rotation.z=Math.max(.26,arm.rotation.z);
    state.grip.rotation.set(-.6*swing,2.075+Math.max(-.46,Math.min(0,swing)),.08);
  }
  function setActive(value) {
    if(enabled===!!value)return;
    enabled=!!value;
    // 湖上小船的角色不一定逐格運行 animate。
    const players=[];
    window.Lake?.ctx?.scene?.traverse(g=>{if(g.userData.body?.userData?.me)players.push(g)});
    for(const g of players)update(g,g.userData.body.userData);
  }
  return {setActive,update,dress,dressTown};
})();
