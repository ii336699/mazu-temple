// 鏡湖。兩本圖鑑、釣餌提示和上鉤共用一份資料。
window.MirrorFish55=(()=>{
 const path='/v35/moon67/shoal/';
 const pond=new Set(['11','12','15','20','22','25','00','01']);
 const site=key=>pond.has(key)?'流螢潭':'鏡湖';
 const list=[
 ['10','桃花扇尾',1,19,'練餌','一群群在岸邊撿食碎屑，受驚時尾巴會像扇子一樣張開。'],
 ['11','露珠鰷',1,14,'紅蟲','在水面下追逐小蟲，轉身時會閃出一道淡金色。'],
 ['12','紫藤鯽',2,32,'練餌','喜歡在樹蔭下結伴覓食，側身的紫紋能藏進倒影。'],
 ['13','蜜斑鬚鯰',2,48,'蚯蚓','沿著湖底巡游，靠兩根鬍鬚找躲在泥裡的活餌。'],
 ['14','星斑鱒',2,54,'川蟲','愛在清涼水流裡逆游，見到漂下來的蟲就會衝上去。'],
 ['15','琉璃鬥魚',3,13,'紅蟲','獨自守著一小片水草，看見倒影就展開藍綠色的鰭。'],
 ['20','栗紋鰍',1,23,'蚯蚓','埋在細沙裡，只露出嘴邊的小鬚，循著震動探頭。'],
 ['21','緋霞圓鯧',3,28,'溪蝦肉','側身藏在紅葉的倒影中，喜歡追食小蝦。'],
 ['22','銀杏燕魚',2,21,'紅蟲','豎起長鰭，慢慢穿行在水草間，啄食葉背的蟲。'],
 ['23','苔金鱸',2,44,'溪蝦肉','藏在長青苔的石頭後，等小蝦游過再突襲。'],
 ['24','霜甲鱘',3,124,'川蟲','順著深水處的石縫找食物，背上的骨板像凝了一層霜。'],
 ['25','杏子金魚',1,25,'地瓜玉米餌','愛在淺水裡翻找沉底的甜餌，兩頰鼓得像熟杏子。'],
 ['00','星砂龍睛',3,31,'地瓜玉米餌','常繞著水底的亮砂打轉，喜歡慢慢散開的甜香。'],
 ['02','弦月飛魚',3,39,'溪蝦肉','追蝦時會掠出湖面，尾鰭在空中劃出一彎細月。'],
 ['moon','月光魚',4,86,'螢火蟲餌','只跟著流螢的冷光浮出深水。先在螢火谷徒步追趕，等流螢停下再捉。',14,.005],
 ['01','櫻花錦鯉',4,118,'地瓜玉米餌','循著落櫻游近潭岸，只肯吃帶著甜香的餌團。',8,.003]
 ].map(([key,n,r,max,bait,habit,gate=0,chance=0],i)=>({
 site:site(key),key,n,r,bait,gate,chance,habit,id:key==='moon'?'mf50_6':'mf55_'+key,w:'r',sh:max<20?1:max<42?2:max<80?3:4,
 p:key==='moon'?5400:key==='01'?6000:[0,25,60,240,240][r], /* 兩種傳說的賣價比照小鎮的傳說（12/24 主委「太便宜了吧 請參照其他傳說」）；稀有 120 → 240（18:27 主委「調高一倍就好」） */sz:[Math.ceil(max*.42),max],icon:path+key+'.webp',
 d:site(key)+'　'+habit+'　'+(gate?'丘陵累計登錄 '+gate+' 種魚後，限定使用':'偏好')+bait+(gate?(key==='moon'?'或月尾螢幼蟲':'或櫻蜜蠶'):'')+'。'+(gate?'一天只會釣到一條。':'')
 }));
 const byId=Object.fromEntries(list.map(f=>[f.id,f]));
 function pick(seen,bait,rand=Math.random){
   const pool=bait?.site?list.filter(f=>f.site===bait.site):list;
   const bonus=(bait?.rod57 ? .01 : 0)+(bait?.dango59 ? .02 : 0);
   bait=bait?.name||bait;
   const count=list.filter(f=>seen.has(f.n)).length;
   const lure=window.HillDig57?.lures.find(l=>l.n===bait);
   const legend=pool.find(f=>f.gate&&count>=f.gate&&(bait===f.bait||lure?.target===f.n));
   const chance=legend?legend.chance*(lure?5:1):0;
   if(chance&&rand()<chance)return legend.n;
   const common=pool.filter(f=>!f.gate),weights=common.map(f=>[0,9,5,2][f.r]*(f.bait===bait?5:1));
   // 從普通池移出一個百分點，傳說門檻與專餌獨立計算。
   const sum=weights.reduce((a,b)=>a+b,0);
   if(bonus){
     const rare=weights.reduce((a,w,i)=>a+(common[i].r===3?w:0),0),shift=sum*bonus/(1-chance);
     weights.forEach((w,i)=>weights[i]*=common[i].r===3?1+shift/rare:1-shift/(sum-rare));
   }
   let t=rand()*sum;
   return common[weights.findIndex(w=>(t-=w)<0)].n;
 }
 const packs=new Map(),lacquer=new Map();
 function load(T,f){
   const k=f.key==='moon'?'moon':f.key[0];
   if(!packs.has(k))packs.set(k,new T.GLTFLoader().loadAsync(path+(k==='moon'?'../models/MoonFish.glb':k+'.glb')).catch(e=>{packs.delete(k);throw e}));
   return packs.get(k);
 }
 // 共用一批透明粒子，頂點著色器控制軌跡，無逐幀分配。
 const effects=new Map();
 function aura(T,moon){
  if(!effects.has(moon)){
   const geo=new T.BufferGeometry(),a=[];
   for(let i=0;i<52;i++)a.push(i/52,(i*.618034)%1,(i*.39213)%1);
   geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},moon:{value:+moon}},
    vertexShader:`uniform float time,moon; varying float fade,kind,ang;
    void main(){
      float p=fract(position.x+time*(.16+position.y*.12));
      float u=p*6.283185+position.z*3.;
      kind=step(.68,position.y);ang=u+time*.85;
      vec3 pos=vec3((p-.45)*1.34,.35*sin(u)+.18*(position.z-.5),.24*cos(u));
      if(moon<.5)pos=vec3(position.z*1.38-.64+.08*cos(u),.56-p*1.12,.27*sin(u));
      fade=sin(p*3.14159)*(.65+.35*sin(ang*3.+position.z*36.));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      gl_PointSize=clamp((.023+.053*kind)*clamp(gl_Position.w*.73,1.,2.4)*projectionMatrix[1][1]*320./max(.1,gl_Position.w)*(.65+fade),2.,40.);
    }`,
    fragmentShader:`uniform float moon;varying float fade,kind,ang;
    void main(){
     vec2 q=gl_PointCoord*2.-1.;float d=length(q);
     vec3 col=mix(vec3(1.,.76,.58),vec3(.54,.84,1.),moon);
     float alpha=pow(max(0.,1.-d),2.);
     if(kind>.5&&moon<.5){
       q=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*q;
       q.x*=1.42+.24*q.y;q.y-=.21*exp(-abs(q.x)*9.);
       alpha=1.-smoothstep(.72,.86,length(q));col=mix(vec3(1.,.44,.62),vec3(1.,.95,.88),.5+.5*q.y);
     }else{
       alpha+=max(0.,1.-d)*exp(-abs(q.x*q.y)*40.);col=mix(col,vec3(1.,.99,.87),alpha*.62);
     }
     gl_FragColor=vec4(col,sqrt(max(0.,fade))*min(1.,alpha));}`});
   effects.set(moon,[geo,mat]);
  }
  const a=new T.Points(...effects.get(moon));a.frustumCulled=false;
  a.onBeforeRender=()=>a.material.uniforms.time.value=performance.now()/1000;
  return a;
 }
 async function build(T,f){
  const gl=await load(T,f),root=new T.Group(),moon=f.key==='moon';
  if(moon){
   const inner=gl.scene.clone(true);
   inner.rotation.y=Math.PI;
   const box=new T.Box3().setFromObject(inner),s=1/box.getSize(new T.Vector3()).x;
   inner.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-s);inner.scale.setScalar(s);root.add(inner);
  }else root.add(gl.scene.getObjectByName('fin'+f.key).clone());
  // 窄高光與透明亮漆共用材質，不疊第二層幾何。
  root.traverse(o=>{
    if(!o.isMesh)return;
    if(!lacquer.has(o.material)){
      const src=o.material;
      lacquer.set(src,new T.MeshPhysicalMaterial({map:src.map,color:src.color,side:src.side,
        roughness:.32,metalness:.035,clearcoat:.47,clearcoatRoughness:.19,
        transparent:src.transparent,opacity:src.opacity,alphaTest:src.alphaTest,vertexColors:src.vertexColors}));
    }
    o.material=lacquer.get(o.material);
  });
  if(f.gate)root.add(aura(T,moon));
  return root;
 }
 return {list,byId,pick,load,build};
})();
