/* 青竹笛。雲湖手持和吹奏共用同一份模型，聲音和吹奏動作仍由原本的 FluteKit 管理。 */
window.LakeDizi = (() => {
  'use strict';
  const url=(window.MZ_FLUX?'three-maps/':'')+'/three-maps/models/treasures/10_BambooDizi.glb';
  const states=new WeakMap();
  let enabled=false, source, pending, retryAt=0;
  function load() {
    if(!pending) {
      pending=Promise.resolve().then(()=>new THREE.GLTFLoader().loadAsync(url)).then(({scene})=>{
        if(!scene.getObjectByProperty('isMesh',true))throw Error(url);
        cut(scene);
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
  // 模型裡的流蘇跟竹管是同一塊，方向是固定的。讀進來以後把流蘇剪開，另外掛在繩結上，
  // 才能不管笛子怎麼拿都垂向地面（主委 12/28 23:49）。
  const KNOT=new THREE.Vector3();
  let tassel=0;
  function cut(scene) {
    const found=[];
    scene.traverse(o=>{if(o.isMesh)found.push(o)});
    const loose=[];
    for(const o of found) {
      const g=o.geometry, p=g.attributes.position, n=p.count, ix=g.index?g.index.array:Array.from({length:n},(_,i)=>i);
      // 同一個位置的點算同一點，找出一塊一塊分開的零件
      const seen=new Map(), root=new Int32Array(n), at=i=>{while(root[i]!==i)i=root[i]=root[root[i]];return i};
      for(let i=0;i<n;i++) {
        const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join();
        root[i]=seen.has(k)?seen.get(k):i; if(!seen.has(k))seen.set(k,i);
      }
      for(let i=0;i<ix.length;i+=3){const a=at(ix[i]);root[at(ix[i+1])]=a;root[at(ix[i+2])]=a}
      const sum=new Map();
      for(let i=0;i<n;i++){const a=at(i),s=sum.get(a)||[0,0];s[0]+=p.getY(i);s[1]++;sum.set(a,s)}
      const hang=i=>{const s=sum.get(at(i));return s[0]/s[1]<-.030};
      const body=[], drop=[];
      for(let i=0;i<ix.length;i+=3)(hang(ix[i])?drop:body).push(ix[i],ix[i+1],ix[i+2]);
      if(!drop.length)continue;
      loose.push([o,drop]);
      g.setIndex(body);
    }
    if(!loose.length)return;
    // 繩結＝流蘇最上面那一圈的中心
    let top=-9, low=9, cx=0, cz=0, c=0;
    for(const [o,ids] of loose)for(const i of ids){const y=o.geometry.attributes.position.getY(i);top=Math.max(top,y);low=Math.min(low,y)}
    for(const [o,ids] of loose)for(const i of ids){const p=o.geometry.attributes.position;if(p.getY(i)>top-.012){cx+=p.getX(i);cz+=p.getZ(i);c++}}
    KNOT.set(cx/c,top,cz/c); tassel=top-low;
    for(const [o,ids] of loose) {
      const map=new Map(), list=[], index=ids.map(i=>{if(!map.has(i)){map.set(i,list.length);list.push(i)}return map.get(i)}), g=new THREE.BufferGeometry();
      for(const [name,a] of Object.entries(o.geometry.attributes)) {
        const k=a.itemSize, out=new Float32Array(list.length*k), get=['getX','getY','getZ','getW'];
        const S=a.array||a.data.array, unit=!a.normalized?1:S instanceof Uint8Array?255:S instanceof Int8Array?127:S instanceof Uint16Array?65535:32767;
        list.forEach((i,j)=>{for(let q=0;q<k;q++)out[j*k+q]=a[get[q]](i)/unit});
        g.setAttribute(name,new THREE.BufferAttribute(out,k));
      }
      g.setIndex(index); g.translate(-KNOT.x,-KNOT.y,-KNOT.z);
      g.computeBoundingSphere(); g.boundingSphere.center.set(0,0,0); g.boundingSphere.radius=tassel*1.15;
      const m=new THREE.Mesh(g,o.material);
      m.name='流蘇'; m.position.copy(KNOT); o.add(m);
    }
  }
  function sway(item) {
    const list=[];
    item.traverse(o=>{if(o.name==='流蘇')list.push(o)});
    const kit=window.MZFluteKit;
    if(!list.length||!kit?.hang)return;
    // 兩種材質分在兩片竹管底下，各自掛，晃的時候一起晃
    for(const m of list)kit.hang(THREE,[m],KNOT,tassel);
  }
  function model(mask) {
    const item=source.clone();
    item.name='雲湖 · 青竹笛';
    item.traverse(o=>{
      o.layers.mask=mask;
      if(o.isMesh)o.castShadow=!!(mask&32);
    });
    sway(item);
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
    // 影子和倒影那兩份不會自己更新流蘇，這裡一起算
    state.grip.updateWorldMatrix(true,true);
    state.grip.traverse(o=>o.userData.hang?.());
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
