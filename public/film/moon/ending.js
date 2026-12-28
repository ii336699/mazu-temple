/* 正式版 public/v35/moon67/ending.js 的同一份片尾（12/29 主委「所有的電視都可以看所有動畫」）。只改了：歌先整首抓下來、離開時的字。正式版改了的話，這裡也要重新拿一份 */
// 櫻花下等你 · shared by the live quest and local rehearsal. The music is the clock.
window.installEnding33=function({T,R,MQ,B,player,stop,mute,volume,knock40}){
 const dir=B+'ending/';
 const prose=[
  [0,'晴子','小鹿，往旁邊挪一點，借我坐坐。','Guarded'],
  [3.9,'蒔明','這裡不行。這裡有人要坐。','Guarded'],
  [7.3,'晴子','那……拿一顆飯糰跟你換呢？','LookUp'],
  [11.3,'蒔明','什麼口味的？','Ask'],
  [14.5,'晴子','老規矩，一人一半。','Recall'],
  [18.6,'蒔明','咦？梅子怎麼又全在我這一半？','Recall'],
  [23,'晴子','不然有個人吃完了，又要眼巴巴地看著我吃。','LookUp'],
  [28,'蒔明','……晴子？','Recognize'],
  [32,'晴子','嗯。','Recognize'],
  [34.8,'晴子','哎唷，怎麼還是這麼小一隻……','Cry'],
  [40.2,'蒔明','妳的辮子呢？','Ask'],
  [43.8,'晴子','早剪啦。我現在都給孫女綁了。','LookUp'],
  [49,'蒔明','那……妳娘的手，後來還疼嗎？','Hurt'],
  [54,'晴子','隔天就能捏飯糰啦。我跟她說，我罵了你，想去跟你道歉。','Recall'],
  [60.2,'蒔明','所以，妳隔天就來了？','Recognize'],
  [64,'晴子','來了呀。可是那排石階，連第一階都找不著了。','Hurt'],
  [70,'蒔明','我一直以為，妳還在生我的氣。晴子，對不起……是我把路弄丟了。','Hurt'],
  [76,'晴子','就為了等我看那一朵花，你連天都沒讓它亮過？','Cry'],
  [82,'蒔明','我不知道山下過了那麼久。我想著，再等一下就好。','Recall'],
  [86,'蒔明','可是，萬一妳剛好走到最後兩階了呢？','Hurt'],
  [92,'晴子','……那兩階，我每次都是用跳的。','Cry'],
  [96,'蒔明','嗯。咚、咚。','LookUp'],
  [99,'蒔明','晴子，妳後來過得好不好？','Ask'],
  [104,'晴子','很好呀。我先生每年都帶全家去山腳下賞花。','Recall'],
  [110,'晴子','我指著山上跟孫女說，阿嬤小時候有個好朋友，就住在那兒。','Recall'],
  [117,'蒔明','妳有沒有跟她說，我們比賽的事？','Ask'],
  [122,'晴子','有啊。滿山找第一朵櫻花，誰先看見就敲兩下盒蓋。','LookUp'],
  [127,'蒔明','輸的人，要分一半的飯糰給贏的人。','Recall'],
  [132,'晴子','可是我贏的時候，你也吃掉我半顆呀。','LookUp'],
  [138,'晴子','好啦，往旁邊挪一點。咱們說好一起看的，還趕得上吧？','LookUp']
 ];
 const cue=144;
 const song=[
  [0,'蒔明','晴子，能不能再唱一次那首歌給我聽？'],
  [5,'晴子','好哇。你跟以前一樣，幫我打拍子。'],
  [9,'',''],
  [12,'晴子','咦？摸到我的辮子了……'],
  [16,'蒔明','妳一坐回老地方，我就想起妳九歲的樣子。'],
  [20,'',''],
  [132.5,'蒔明','妳剛剛，最後一句又唱了兩遍。'],
  [137,'晴子','還不都怪你。每次唱到那兒，你就說「再一次」。'],
  [142.5,'晴子','別動，你鼻子上……跟我第一次見你一樣。'],
  [146.5,'晴子','咦？我的手……怎麼穿過去了？'],
  [151,'蒔明','我把月亮留在那兒，得一直拿身上的光去換。'],
  [157,'蒔明','我以為只要一點點就夠了。妳看……只剩這麼一點了。'],
  [162,'晴子','快放手呀！我不要看花了。你把光收回來！'],
  [167.5,'晴子','小鹿……你收不回來了，是不是？'],
  [171.5,'',''],
  [174,'晴子','你倒是說話呀……'],
  [177,'蒔明','明年花開，妳帶孫女來，替我敲兩下，好嗎？'],
  [181,'晴子','那這次……你可要敲回來喔。'],
  [185,'蒔明','要是有花瓣黏在她鼻子上，就是我啦。'],
  [189,'',''],
  [191.5,'蒔明','晴子，快看。這回咱們誰也沒搶先。'],
  [195,'',''],
  [199.8,'晴子阿嬤','你看，小鹿，櫻花開了……'],
  [206,'','']
 ];
 // Each entry points to its panel on the original four sheets. Stay with
 // Haruko's memory, omitting the observatory cutaway from the quest.
 const memories=[
  [36,0,'小時候，有天放學，我發現了一條通往山上的石階。'],
  [42,1,'樹上有個男孩子，自稱是山神。鼻尖上還黏著一片花瓣。'],
  [48.5,2,'我分了他半顆飯糰。從那天起，我就多了一個放學後一起玩的朋友。'],
  [55.5,3,'每年春天，我們都在山坡上比賽，看誰先找到第一朵櫻花。'],
  [62,4,'咚、咚。我敲了兩下盒蓋。那年我贏了，把花送給小鹿。'],
  [68,5,'九歲那年春天，我又在坡上唱歌給他聽。月亮一過樹梢，我就得回家。'],
  [74.5,6,'為了再聽一遍，小鹿偷偷把月亮留在了樹梢。'],
  [81,7,'山下早過了半夜。娘提著燈來找我，在石階上摔了一跤。'],
  [87.5,8,'「你為什麼又亂調時間！都是你害的，我再也不來了！」'],
  [94,9,'為了向我道歉，他把我去年送他的那朵花，放進了便當盒。'],
  [101,10,'隔天我帶著飯糰回去，想跟他說對不起。可我連第一階都找不到。'],
  [107,11,'山頂那棵我澆了好幾年的老樹，偏偏在那晚冒出了第一個花苞。'],
  [112.5,11,'我們約好一起看它開。小鹿讓山上停在天亮前，山下卻過了八十三年。'],
  [118,12,'直到小鹿的力氣漸漸不夠了，門才又開了。有人把便當盒帶了回來。'],
  [123.5,14,'我都當阿嬤了。他還把那朵花留著。'],
  [127.5,15,'這一次，我終於能親口跟他說：「小鹿，我來了。」']
 ];
 const mode=(ls,t)=>{let i=0;while(i+1<ls.length&&t>=ls[i+1][0])i++;return i};
 const clamp=x=>Math.max(0,Math.min(1,x)),S=(a,b,x)=>{const v=clamp((x-a)/(b-a));return v*v*(3-2*v)};
 const wave=(a,b,c,d,t)=>S(a,b,t)*(1-S(c,d,t));
 const {sin,cos,PI}=Math;
 const style=document.createElement('style');
 style.textContent="body.ending33>*:not(#c):not(#end33):not(script):not(style){visibility:hidden!important}\n#end33{--ink:#fff5da;--rose:#ffd9c6;position:fixed;inset:0;z-index:2147483100;isolation:isolate;overflow:hidden;color:var(--ink);touch-action:none;user-select:none;-webkit-user-select:none;font-family:\"Noto Serif TC\",\"Songti TC\",\"PMingLiU\",serif;letter-spacing:.08em;text-align:center}\n#end33 [hidden]{display:none!important}\n#end33 .cover,#end33 .book,#end33 .veil,#end33 .shade{position:absolute;inset:0;pointer-events:none}\n#end33 .cover{background:linear-gradient(#101625a3,transparent 20%,transparent 64%,#081123bd);box-shadow:inset 0 0 10vmin #140a1b59}\n#end33 .book{display:grid;place-items:center;background:radial-gradient(ellipse at 50% 49%,#433041,#171927 72%,#0f111c)}\n#end33 .folio{position:relative;width:min(92vw,106vh);margin-top:-6vh;box-shadow:0 1.4em 6em #0e0c19;outline:1px solid #ebc7a880;outline-offset:5px}\n#end33 .art{width:100%;aspect-ratio:1.5;background-size:202% 202%;background-repeat:no-repeat}\n#end33 .memo33{position:absolute;transform:none;white-space:normal;text-align:center;top:calc(100% + 3.3vh);left:-5%;width:110%;font-size:clamp(16px,2.6vh,26px);line-height:1.7;text-wrap:balance}\n#end33 .line{position:absolute;bottom:max(6%,env(safe-area-inset-bottom));left:6%;width:88%;font-size:clamp(18px,3.3vh,33px);font-weight:bold;line-height:1.55;text-shadow:0 1px 3px black,0 2px 10px #060913,0 0 16px #101523;pointer-events:none}\n#end33 .line b{color:#ffdfa3;font-size:.79em;letter-spacing:.26em}\n#end33 .line b:before,#end33 .line b:after{content:\"\";display:inline-block;width:2.1em;height:1px;background:#ecc08499;vertical-align:middle;margin:0 .8em}\n#end33 .line p{margin:.25em 0;text-wrap:balance}\n#end33 .title{position:absolute;left:0;right:0;bottom:7%;display:grid;justify-items:center;text-shadow:0 2px 16px #050514,0 1px 4px #090717;pointer-events:none}\n#end33 .title:not(.fin){top:17%;bottom:auto;right:auto;left:7%;opacity:0}#end33 .title strong{font-size:clamp(29px,5.8vh,68px);letter-spacing:.28em;padding-left:.28em;margin:.17em auto}\n#end33 .title small{font-size:clamp(12px,2vh,19px);letter-spacing:.25em}\n#end33 .veil{background:#131625}\n#end33 nav{position:absolute;top:max(14px,env(safe-area-inset-top));right:4%;display:flex;gap:8px;opacity:0;transition:opacity .5s;pointer-events:none}\n#end33.awake nav,#end33 nav:has(:focus-visible){opacity:.98;pointer-events:auto}\n#end33 button{border:1px solid #ead5c36b;background:#15192dac;box-shadow:none;color:#fff0dc;font:500 14px/1.2 sans-serif;border-radius:24px;padding:10px 14px;cursor:pointer;min-height:38px}\n#end33 .ask{position:absolute;inset:0;background:#0e101cd9;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:12px;padding:22px}\n#end33 .ask p{width:100%;line-height:1.65}#end33 .ask button:first-of-type{color:#161522;background:#ffdfab}\n@media(max-aspect-ratio:4/5){#end33 .memo33{width:90%;left:5%;font-size:17px}#end33 .line{bottom:12%}#end33 .folio{margin-top:-11vh}#end33 .title{bottom:14%}#end33 .title:not(.fin){top:auto;left:0;right:0;bottom:8%}#end33 button{padding:9px 12px}}";
 document.head.append(style);
 MQ.ending33=function(grandma,adultFace,finish,child,childFace){
  if(R.film33||R.k!=='moon')return;
  const {api,zone,sc}=R,h=api.models['Shiming-II'],mix=api.mix,day=zone.story;
  stop();player.target.copy(player.pos);player.path=[];window.moonBusy29=true;
  const el=document.createElement('section');el.id='end33';el.setAttribute('aria-label','櫻花下等你　終章');
  el.innerHTML='<div class="cover"></div><div class="book" hidden><div class="folio"><div class="art"></div><div class="memo33"></div></div></div><div class="shade"></div><div class="line" aria-live="polite"><b></b><p></p></div><div class="title"><small>望 月 丘 陵</small><strong>櫻花下等你</strong><small>蒔明　與　晴子</small></div><div class="veil"></div><nav><button id="sound33"></button><button id="pause33">暫停</button><button id="next33">下一句</button><button id="exit33">離開</button></nav><div class="ask" hidden><p></p><button id="back33">繼續看</button><button id="leave33">離開，保留進度</button></div><audio playsinline preload="auto"></audio>';
  document.body.appendChild(el);document.body.classList.add('ending33');
  const $=q=>el.querySelector(q),music=$('audio'),pause=$('#pause33'),next=$('#next33'),sound=$('#sound33'),ask=$('.ask');
  const track=dir+'song.m4a';let blobUrl=null;
  const gate=document.createElement('div');gate.className='ask';gate.setAttribute('role','dialog');gate.setAttribute('aria-label','終章播放設定');
  gate.innerHTML='<p><strong style="font-size:1.48em;letter-spacing:.19em">櫻花下等你</strong><br><br>接下來是一段有音樂的劇情動畫。<br>要開啟音樂，聽晴子唱歌嗎？</p><button id="listen62">開啟音樂觀看</button><button id="quiet62">靜音觀看</button><button id="later62">稍後再看</button>';
  el.append(gate);$('nav').hidden=true;
  music.volume=clamp(volume())||.72;music.muted=true;
  const local62=true; // 整首先抓下來再播：測試站的檔案不能一段一段抓
  if(!local62){music.src=track;music.load()}
  const label=()=>{sound.textContent=music.muted?'開啟音樂':'靜音'};label();
  const pages=[1,2,3,4].map(i=>{const im=new Image();im.src=dir+i+'.webp';im.decode?.().catch(()=>{});return im});
  let time=0,now0=performance.now(),running=false,playing=false,stopped=false,silent=false,blocked=false,lastPage=-2,lastKey='',lastLine='',action=null,closeQueued=false;
  const av=new T.Group();av.name='晴子';
  // Child and adult are distinct temporary avatars. The town NPC stays untouched.
  function prepare(actor){
   const parent=actor.hips.parent,head=actor.head.children[0],skin=head.material,mat=skin.clone();
   av.add(actor.hips);head.material=mat;mat.emissive.setHex(0xffd2ad);mat.emissiveIntensity=.55;mat.roughness=1;
   const joints=[actor.torso,actor.head,...actor.legs,...actor.arms],saved=joints.map(j=>j.rotation.clone());
   const height=actor.hips.position.y;
   return {height,mat,restore(){
    parent.add(actor.hips);actor.hips.position.y=height;actor.hips.visible=true;
    joints.forEach((j,i)=>j.rotation.copy(saved[i]));head.material=skin;mat.dispose();
   }};
  }
  const elder=prepare(grandma),girl=prepare(child);
  // Load only for the finale. Stay with the same child for the entire take.
  let kid=null,branchReady=null,inSeat=false;
  function disposeGirl(actor){
   actor.parent?.remove(actor);
   actor.traverse(n=>{
    if(!n.isMesh)return;
    n.geometry.dispose();n.skeleton?.dispose?.();n.material.map?.dispose();n.material.dispose();
   });
  }
  new T.GLTFLoader().loadAsync(B+'models/Haruko.glb').then(g=>{
   const o=g.scene;
   if(stopped||inSeat){disposeGirl(o);return}
   const clip=g.animations.find(a=>a.name==='OnBranch');
   const mesh=o.getObjectByProperty('isSkinnedMesh',true);
   if(!clip||!mesh){disposeGirl(o);return}
   o.name='晴子・九歲';o.visible=false;
   mesh.frustumCulled=false;
   const mat=mesh.material;
   // Soft cel fill to match the companion's painted palette even in full moonlight.
   mat.customProgramCacheKey=()=>'harukoInk42';
   mat.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
     float sunlit=smoothstep(-.12,.12,dot(normal,normalize(vec3(-.44,.76,.67))));
     float rim=pow(1.-clamp(abs(normal.z),0.,1.),3.);
     vec3 tint=mix(vec3(.68,.68,.83),vec3(.96,.95,1.),sunlit);
     vec3 paint=pow(max(diffuseColor.rgb,vec3(.0)),vec3(.9));
     outgoingLight=paint*mix(tint,vec3(.87,.88,.95),.35)+vec3(.071,.054,.05)*rim;
     gl_FragColor=vec4(outgoingLight,diffuseColor.a);`);
   };
   const mx=new T.AnimationMixer(o);
   mx.clipAction(clip).play();mx.update(0);
   function part(name){
    const bone=o.getObjectByName(name);
    return {bone,base:bone.quaternion.clone()};
   }
   kid={o,mx,mesh,head:part('Head'),chest:part('Chest'),arm:part('Arm_L'),fore:part('Forearm_L'),hand:part('Hand_L')};
   o.scale.setScalar(1.55);av.add(o);
  }).catch(error=>console.warn('晴子模型未載入，保留小時候的替身',error));
  const tin=api.models.Lunchbox.clone(true);
  tin.name='晴子的便當盒';tin.visible=false;tin.scale.setScalar(1.08);
  sc.add(tin);
  const h0=h.position.clone(),hr=h.rotation.clone();
  sc.add(av);av.visible=h.visible=true;av.scale.setScalar(1.17);
  const headBone=h.getObjectByName('Head'),tapArm=h.getObjectByName('Forearm.R'),faces=[];
  h.traverse(n=>{if(n.morphTargetDictionary)faces.push(n)});
  // During the dissolve write only the nearest surface to depth first. Otherwise the
  // eyes, mouth and back of the robe all show through the fading silhouette.
  const masks=[];
  h.traverse(n=>{if(n.isSkinnedMesh&&!Array.isArray(n.material)&&!n.material.transparent)masks.push(n)});
  const depthPass=masks.map(n=>{
   const mat=n.material.clone();
   mat.onBeforeCompile=n.material.onBeforeCompile;
   mat.customProgramCacheKey=n.material.customProgramCacheKey;
   mat.transparent=true;mat.colorWrite=false;mat.depthWrite=true;
   const mask=new T.SkinnedMesh(n.geometry,mat);
   mask.bindMode=n.bindMode;mask.bind(n.skeleton,n.bindMatrix);
   mask.morphTargetInfluences=n.morphTargetInfluences;
   mask.frustumCulled=false;mask.userData.depthOnly42=true;
   // Let the scenery and halo draw behind him before masking the internal layers.
   mask.userData.previousOrder=n.renderOrder;
   mask.renderOrder=1;mask.visible=false;n.add(mask);
   return mask;
  });
  const center=new T.Vector3(-.30,zone.ground(-.30,4.65),4.65);
  const seat=new T.Vector3(-6.3,zone.ground(0,0)+7.77,4.2),right=new T.Vector3(.881,0,-.472),front=new T.Vector3(-.472,0,-.881);
  seat.addScaledVector(right,-.77);seat.y+=.09;
  const tmp=new T.Vector3(),target=new T.Vector3(),doll=new T.Object3D();
  const fx=new T.Group();sc.add(fx);
  // A shallow cup with a split tip. A single shared mesh for all instanced petals.
  function sakuraPetal(){
   const pos=[],rgb=[],idx=[];
   for(let i=0;i<=5;i++)for(let j=-3;j<=3;j++){
    const v=i/5,u=j/3,w=.09+.91*Math.pow(Math.sin(PI*v*.84),.67);
    const notch=(1-Math.abs(u))*v**6;
    pos.push(2*v-1-.285*notch-.195*u*u*v**4,w*u,.40*u*u+.30*v*v);
    rgb.push(1,.12+.53*v,.34+.40*v);
    const t=pos.length/3-1;
    if(i>0&&j>-3)idx.push(t-8,t-1,t,t-8,t,t-7);
   }
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geometry.setIndex(idx);
   return geometry;
  }
  const petals=new T.InstancedMesh(sakuraPetal(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),232);
  petals.frustumCulled=false;fx.add(petals);
  const halo=document.createElement('canvas');halo.width=halo.height=128;const ctx=halo.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [r,a] of [[0,1],[.18,.81],[.46,.28],[.76,.07],[1,0]])grad.addColorStop(r,'rgba(255,215,148,'+a+')');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(halo),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  fx.add(glow);
  // Real five-petal blossoms, one cluster after another along the seat before the whole crown follows.
  const sprays=new T.InstancedMesh(petals.geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),54*5);sprays.frustumCulled=false;fx.add(sprays);
  // Use the same flower positions and opening wave as the tree's vertex shader.
  // One point batch for the close-up and the canopy. No per-frame buffer uploads.
  function blossomDust(){
   const tips=zone.branchSites42,close=48,count=close+(matchMedia('(pointer:coarse)').matches?480:960);
   const geom=new T.BufferGeometry(),pos=new Float32Array(count*3),params=new Float32Array(count*3);
   for(let i=0;i<count;i++){
    const k=Math.floor(((i*.61803398875)%1)*tips.count);
    if(i<close){
     const j=Math.floor(i/4),span=(j%2?1:-1)*j*.054-.38;
     tmp.copy(seat).addScaledVector(right,span).addScaledVector(front,.18);
     tmp.y-=.16;tmp.toArray(pos,i*3);
    }else tmp.fromBufferAttribute(tips,k).toArray(pos,i*3);
    params.set([(i*.754877666)%1,(i*.569840296+.3)%1,i<close?199+Math.floor(i/4)*.165+.14*(i%4):0],3*i);
   }
   geom.setAttribute('position',new T.BufferAttribute(pos,3));
   geom.setAttribute('seed42',new T.BufferAttribute(params,3));
   const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,
    uniforms:{seconds:{value:0},heightPx:{value:700},origin33:{value:new T.Vector3(-6.3,zone.ground(0,0)+7.75,4.2)}},
    vertexShader:`
     attribute vec3 seed42;
     uniform float seconds,heightPx;
     uniform vec3 origin33;
     varying vec3 tint;
     varying float gain;
     void main(){
      float a=seed42.x*6.283185,b=seed42.y;
      bool local=seed42.z>0.;
      float openAt=min(.67,length(position-origin33)*.0205)+.209*fract(dot(position,vec3(13.73,7.13,3.49)));
      // Invert smoothstep to get the exact second the petal cluster opens.
      float u=.5-sin(asin(clamp(1.-2.*openAt,-1.,1.))/3.);
      float age=seconds-(local?seed42.z:201.+13.*u+.32*b);
      float f=clamp(age/(local?1.65+b:2.9+2.15*b),0.,1.);
      vec3 p=position;
      float travel=(local?.50:5.7)*f;
      p+=travel*vec3(.46+.62*cos(a+f*1.4),.09+.94*b+.29*sin(6.*f+a),.63*sin(a+f));
      p.xz+=vec2(sin(6.*f+a),cos(5.*f+a))*(local?.03:.29);
      vec4 v=modelViewMatrix*vec4(p,1.);
      if(!local)v.xyz-=normalize(v.xyz)*min(length(v.xyz)*.22,5.2)*smoothstep(.0,.37,f);
      gl_Position=projectionMatrix*v;
      float d=max(.7,-v.z);
      float size=heightPx*projectionMatrix[1][1]*(local?.036:.46)/d;
      gl_PointSize=clamp(size*(.72+.64*b),3.,local?21.:31.);
      float drift=.64+.36*sin(4.4*seconds+a*3.);
      gain=smoothstep(0.,.14,f)*(1.-smoothstep(.39,1.,f))*drift*(1.-smoothstep(206.3,209.,seconds));
      tint=mix(vec3(1.,.32,.16),vec3(1.,.72,.22),b);
      if(!local)gain*=smoothstep(2.,10.,d);
     }`,
    fragmentShader:`
     varying vec3 tint;
     varying float gain;
     void main(){
      vec2 q=gl_PointCoord*2.-1.;
      float r=dot(q,q);
      float falloff=exp(-r*6.);
      float core=exp(-r*46.);
      gl_FragColor=vec4(mix(tint,vec3(1.,.96,.78),core),gain*(1.18*core+.44*falloff));
     }`
   });
   const dust=new T.Points(geom,material);
   dust.name='櫻花初綻・花粉';dust.frustumCulled=false;dust.renderOrder=4;dust.visible=false;fx.add(dust);
   return dust;
  }
  const dust=blossomDust();
  // Each petal is born on a vertex of the seated deer, then catches a curl of wind.
  // Sample the pose just once. Both the gold sparks and the folding petals use that origin.
  const n48=petals.count,origins48=[],sites48=[];
  let count48=0;
  h.traverse(o=>{
   if(!o.isSkinnedMesh||o.userData.depthOnly42||!o.geometry.attributes.position)return;
   const size=o.geometry.attributes.position.count;
   sites48.push({o,start:count48,end:count48+size});count48+=size;
  });
  function sample48(){
   h.updateMatrixWorld(true);
   for(let j=0;j<n48;j++){
    const index=Math.floor((j*.61803398875%1)*count48),point=new T.Vector3();
    const mesh=sites48.find(q=>q.end>index);
    if(mesh&&mesh.o.boneTransform){
      mesh.o.boneTransform(index-mesh.start,point);point.applyMatrix4(mesh.o.matrixWorld);
    }else{
      point.copy(h.position);point.x+=.26*cos(j*2.4);point.y+=.23+1.12*(j%31)/30;point.z+=.24*sin(j*2.4);
    }
    origins48.push(point);
   }
  }
  const sparkGeo48=new T.BufferGeometry(),stars48=new Float32Array(n48*3),pulse48=new Float32Array(n48);
  sparkGeo48.setAttribute('position',new T.BufferAttribute(stars48,3));sparkGeo48.setAttribute('pulse',new T.BufferAttribute(pulse48,1));
  const glints48=new T.Points(sparkGeo48,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{scale48:{value:720}},
    vertexShader:`attribute float pulse;varying float amount;uniform float scale48;
      void main(){amount=pulse;vec4 v=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*v;gl_PointSize=clamp(scale48*pulse*.126/max(.2,-v.z),1.,62.);}`,
    fragmentShader:`varying float amount;
     void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float d=dot(p,p);
      float gleam=exp(-7.*d)+.66*exp(-32.*min(p.x,p.y)-2.5*length(p));
      gl_FragColor=vec4(mix(vec3(1.,.41,.18),vec3(1.,.95,.68),exp(-6.*d)),amount*gleam);}`
  }));
  glints48.frustumCulled=false;glints48.renderOrder=5;fx.add(glints48);
  // A single flower opens on the bough between them before the wave reaches the canopy.
  const first48=new T.Group();fx.add(first48);
  first48.position.copy(seat).addScaledVector(front,.35).addScaledVector(right,-.43);
  first48.position.y-=.06;
  first48.rotation.y=Math.atan2(front.x,front.z);
  const heart48=new T.Mesh(new T.SphereGeometry(.025,10,6),new T.MeshBasicMaterial({color:0xffcd60}));
  first48.add(heart48);
  const layers48=Array.from({length:5},(_,i)=>{
    const joint=new T.Group(),face=new T.Mesh(petals.geometry,petals.material);
    face.position.x=.067;face.scale.set(.071,.058,.047);joint.add(face);
    const spoke=new T.Group();spoke.rotation.z=.31+i*2*PI/5;spoke.add(joint);first48.add(spoke);return joint;
  });
  function release48(m){
    glints48.visible=petals.visible=m>184.5&&m<206;
    first48.visible=m>192;
    first48.scale.setScalar(.24*S(192,193,m)+.76*S(196.9,199.9,m));
    layers48.forEach((p,i)=>p.rotation.y=-1.37+1.26*S(196.5+.32*i,198.1+.32*i,m));
    if(!petals.visible)return;
    if(!origins48.length)sample48();
    glints48.material.uniforms.scale48.value=document.getElementById('c')?.height||innerHeight;
    for(let j=0;j<n48;j++){
      const a=j*2.399963,r=(j*.7237)%1;
      const birth=j%9===0?185+7*r:192.6+4.44*r;
      const u=clamp((m-birth)/(4.3+2.1*sin(a)**2)),lift=u*(2-u);
      const angle=a+lift*(j%2?3.8:-3.8);
      const pos=doll.position.copy(origins48[j]);
      pos.addScaledVector(right,lift*(.94*sin(angle)-.56+(j%9-4)*.125));
      pos.addScaledVector(front,.12+lift*(.36*cos(angle)+.20));
      pos.y+=lift*(1.7+.48*sin(j*1.7))+.27*sin(a+u*7)*lift-2.35*u*u;
      if(j%5===0)pos.lerp(first48.position,S(.36,.99,u));
      const k=(.021+.023*((j*.183)%1))*S(.04,.24,u)*(1-S(.74,1,u));
      doll.rotation.set(j+u*8,a+u*7,u*4.2);
      doll.scale.set(k,k*.78,k*.46);doll.updateMatrix();petals.setMatrixAt(j,doll.matrix);
      pos.toArray(stars48,j*3);
      pulse48[j]=wave(birth-.36,birth+.07,birth+.84,birth+4.4,m)*(.72+.29*cos(j+m*6));
    }
    sparkGeo48.attributes.position.needsUpdate=true;sparkGeo48.attributes.pulse.needsUpdate=true;
    petals.instanceMatrix.needsUpdate=true;
  }

  const petal=new T.Mesh(petals.geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  const nose=h.getObjectByName('FaceAnchor');
  if(nose)nose.add(petal);
  petal.visible=false;
  const drop=new T.Mesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xc6edff,transparent:true,opacity:.72,depthWrite:false}));
  drop.visible=false;
  // One shared luminous quaver, facing the camera in world space.
  const paper63=document.createElement('canvas');paper63.width=paper63.height=128;
  const ink63=paper63.getContext('2d');
  ink63.fillStyle='#fff8cf';ink63.shadowColor='#ffc773';ink63.shadowBlur=14;
  const glyph63=new Path2D('M58 82 L58 21 Q85 39 92 52 Q99 67 85 76 Q93 60 68 49 L68 89 C68 110 22 117 25 96 Q28 80 58 82Z');
  ink63.fill(glyph63);ink63.fill(glyph63);
  const noteMap63=new T.CanvasTexture(paper63);
  const notes63=Array.from({length:4},(_,i)=>{
   const n=new T.Sprite(new T.SpriteMaterial({map:noteMap63,color:i%2?0xffdfdf:0xfff5be,transparent:true,depthWrite:false,fog:false}));
   n.visible=false;sc.add(n);return n;
  });
  function melody63(m){
   for(let i=0;i<notes63.length;i++){
    const n=notes63[i],u=(m-20-i*1.05)%4.2/4.2;
    n.visible=m>=20&&m<36&&u>=0;
    if(!n.visible)continue;
    n.position.copy(av.position).addScaledVector(right,(i%2?1:-1)*(.17+.39*u)+.095*sin(6*u+i));
    n.position.y+=1.59+.93*u;
    n.scale.setScalar(.26+.05*sin(PI*u));n.material.rotation=.22*sin(5*u+i);
    n.material.opacity=wave(0,.16,.68,1,u)*(1-S(34.6,36,m));
   }
  }
  const twin63=drop.clone();twin63.visible=false;
  const film=R.film33=day.cinema33={fade:0,dawn:0,music:1,draw};
  function end(ok){
   if(stopped)return;stopped=true;music.pause();if(blobUrl)URL.revokeObjectURL(blobUrl);music.removeAttribute('src');music.load();
   window.removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',hide);
   day.moonLens48.value=1;R.film33=day.cinema33=null;api.shine.value=0;if(headBone&&film.baseHead)headBone.quaternion.copy(film.baseHead);
   if(tapArm&&film.armBase)tapArm.quaternion.copy(film.armBase);
   mix.stopAllAction();
   for(const mask of depthPass){mask.parent.renderOrder=mask.userData.previousOrder;mask.parent.remove(mask);mask.material.dispose()}
   h.position.copy(h0);h.rotation.copy(hr);api.setComplete(ok);if(!ok)api.play('LookUp');
   nose?.remove(petal);petal.material.dispose();twin63.parent?.remove(twin63);for(const n of notes63){sc.remove(n);n.material.dispose()}noteMap63.dispose();drop.parent?.remove(drop);drop.geometry.dispose();drop.material.dispose();
   dust.geometry.dispose();dust.material.dispose();sparkGeo48.dispose();glints48.material.dispose();heart48.geometry.dispose();heart48.material.dispose();
   sc.remove(tin);if(kid){kid.mx.stopAllAction();disposeGirl(kid.o)}
   sc.remove(av);elder.restore();girl.restore();
   sc.remove(fx);petals.geometry.dispose();petals.dispose?.();sprays.dispose?.();
   glow.material.map.dispose();for(const a of [glow,petals,sprays])a.material.dispose();
   el.remove();document.body.classList.remove('ending33');window.moonBusy29=false;stop();finish(ok);
  }
  const wake=()=>{el.classList.add('awake');film.woke=performance.now()};
  function pauseAt(on){
   running=!on;now0=performance.now();pause.textContent=on?'繼續':'暫停';
   if(on)music.pause();else if(playing&&!silent)startAudio();
   wake();
  }
  function startAudio(){
   if(stopped||!running||silent)return;
   music.play().catch(e=>{
    if(stopped||!running||e.name==='AbortError')return;
    if(music.error){silent=true;pauseAt(true);pause.textContent='無聲繼續';return;}
    blocked=true;pauseAt(true);pause.textContent='播放歌曲';
   });
  }
  if(local62){
   const listen=$('#listen62'),quiet=$('#quiet62');listen.disabled=quiet.disabled=true;
   fetch(track).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>{
    if(stopped)return;blobUrl=URL.createObjectURL(b);music.src=blobUrl;
   }).catch(()=>{if(!stopped)music.src=track}).finally(()=>{if(!stopped){music.load();listen.disabled=quiet.disabled=false}});
  }
  function begin(){film.music=0;playing=true;time=cue;startAudio()}
  function advance(){
   if(!running||playing)return;
   const i=mode(prose,time);if(i===prose.length-1)begin();else time=prose[i+1][0];
   now0=performance.now();
  }
  function leave(){pauseAt(true);ask.hidden=false;$('.ask p').textContent='先離開這段回憶嗎？下次可以再打開電視看。'}
  const key=e=>{
   if(!['Space','Enter','Escape','KeyF','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return;
   if(!gate.hidden||e.target.tagName==='BUTTON'&&e.code==='Enter')return;
   e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
   if(e.code==='Escape'){if(ask.hidden)leave();else $('#back33').click()}
   else if(ask.hidden&&['Space','Enter'].includes(e.code)){if(playing||!running)pause.click();else advance()}
  };
  const hide=()=>{if(document.hidden&&running)pauseAt(true)};
  window.addEventListener('keydown',key,true);document.addEventListener('visibilitychange',hide);
  el.onpointermove=el.onpointerdown=wake;wake();
  el.onclick=e=>{if(e.target.closest('button,nav,.ask')||!ask.hidden)return;if(playing)wake();else advance()};
  pause.onclick=()=>{blocked=false;pauseAt(running)};
  next.onclick=advance;sound.onclick=()=>{music.muted=!music.muted;label();if(!music.muted&&music.volume===0)music.volume=.72};
  $('#exit33').onclick=leave;$('#back33').onclick=()=>{ask.hidden=true;pauseAt(false)};$('#leave33').onclick=()=>end(false);
  function choose62(audible){
   if(gate.hidden||stopped)return;
   gate.hidden=true;$('nav').hidden=false;
   music.muted=!audible;label();
   // Unlock this exact element synchronously. No later source or global mute reset.
   const attempt=music.play();music.pause();attempt?.catch(()=>{});
   running=true;now0=performance.now();wake();
  }
  $('#listen62').onclick=()=>choose62(true);
  $('#quiet62').onclick=()=>choose62(false);
  $('#later62').onclick=()=>end(false);

  function paint(t,m,sceneIx,entry,age){
   next.hidden=playing;el.classList.toggle('awake',!running||(!playing&&age<1.8)||performance.now()-film.woke<2700);
   const word=entry[2],who=entry[1],page=playing&&m>=36&&m<132?mode(memories,m):-1;
   if(page!==lastPage){
    lastPage=page;$('.book').hidden=page<0;
    if(page>=0){
     const panel=memories[page][1],sheet=pages[panel>>2],art=$('.art');
     if(memories[page-1]?.[1]!==panel||!art.style.backgroundImage)art.style.backgroundImage='url("'+sheet.src+'")';art.style.backgroundPosition=(panel%2?'100%':'0%')+' '+(panel%4>1?'100%':'0%');
     $('.memo33').textContent=memories[page][2];
    }
   }
   if(page>=0){
    let a=page,b=page;
    while(a>0&&memories[a-1][1]===memories[a][1])a--;
    while(b+1<memories.length&&memories[b+1][1]===memories[b][1])b++;
    const start=memories[a][0],end=memories[b+1]?.[0]||132;
    $('.book').style.opacity=wave(36,37.7,130,132,m);
    $('.folio').style.opacity=.15+.85*wave(start,start+.66,end-.48,end,m);
   }
   if(word!==lastLine){lastLine=word;$('.line b').textContent=who;$('.line p').textContent=word;$('.line').hidden=!word}
   const remain=(playing?song[sceneIx+1]?.[0]??217:prose[sceneIx+1]?.[0]??cue)-(playing?m:t);
   $('.line').style.opacity=S(0,.29,age)*S(0,.38,remain);
   $('.veil').style.opacity=Math.max(1-S(0,1.15,t),wave(8.4,9.75,10,11.6,m));
   day.moonLens48.value=m>=9.8&&m<142.25?1.24:1;
   const end=m>=210;$('.title').style.opacity=Math.max(wave(22,24,29,33,m),S(210,211.8,m));
   if(end!==film.endTitle){film.endTitle=end;$('.title small:last-child').textContent=end?'雲端天后宮　・　完':'蒔明　與　晴子';$('.title').classList.toggle('fin',end)}
  }
  const axisX=new T.Vector3(1,0,0),axisZ=new T.Vector3(0,0,1);
  function act(t,m,i,entry,age,sit){
   const g=sit?child:grandma,{mat:faceMat,height:gs}=sit?girl:elder,face=sit?childFace:adultFace;
   grandma.hips.visible=!sit;child.hips.visible=sit;av.scale.setScalar(sit?1.035:1.17);
   const last=wave(132,141,199,203.5,m),askName=wave(27,29,37,42,t);
   if(headBone&&film.baseHead)headBone.quaternion.copy(film.baseHead);
   if(tapArm&&film.armBase)tapArm.quaternion.copy(film.armBase);
   const key=sit?'MoonDuet':entry[3]||'Ask';
   if(lastKey!==key){
    lastKey=key;
    const clip=h.userData.clips.find(c=>c.name===key),old=action;
    action=mix.clipAction(clip).reset().setEffectiveWeight(1).setEffectiveTimeScale(1);
    if(!sit){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true}else action.setLoop(T.LoopRepeat,Infinity);
    action.play();if(old&&old!==action){if(sit)old.stop();else action.crossFadeFrom(old,.64,false)}
   }
   mix.update(Math.min(.09,Math.max(0,t-(film.last??t))));film.last=t;
   const speaking=entry[1]==='晴子'||entry[1]==='晴子阿嬤',boy=entry[1]==='蒔明',talking=wave(.1,.4,Math.max(1.2,entry[2].length*.205),Math.max(1.5,entry[2].length*.205+.4),age);
   const nod=(.5-.5*cos(2*PI*S(.35,1.7,age))),lift=wave(14,16,21,25,t),reach=wave(32,35,42,46,t);
   const breath=sin(t*2.15),smile=wave(18,22,25,29,t)+wave(42,44,48,49,t)+wave(94,96,97,99,t)+wave(104,108,114,117,t)+wave(121,126,cue+135,cue+142,t);
   const tremble=wave(32,36,43,46,t)+wave(64,67,71,74,t)+wave(79,83,93,96,t)+.72*wave(146,151,177,186,m);
   if(sit){
    if(!inSeat){branchReady=!!kid;inSeat=true;}
    child.hips.visible=!branchReady;
    if(kid)kid.o.visible=branchReady;
    h.position.copy(seat).addScaledVector(right,-.50).addScaledVector(front,.205);h.position.y-=.445;
    h.position.addScaledVector(right,.107*wave(142,145.4,147,150,m));
    av.position.copy(seat).addScaledVector(right,.555-.072*last-.121*wave(142,145,147,151,m)).addScaledVector(front,.181);av.position.y-=branchReady?.51:.364;
    const yaw=Math.atan2(front.x,front.z);
    const notice=S(190,194,m);
    h.rotation.y=yaw-.12-.31*last;
    av.rotation.y=yaw+.08+.245*last+.08*notice;
    tin.visible=true;tin.position.copy(seat).addScaledVector(front,.16);tin.position.y-=.15;
    tin.rotation.y=yaw+.12;tin.rotation.x=.035+.036*(wave(189.45,189.49,189.51,189.66,m)+wave(190.21,190.25,190.27,190.42,m));
   }else{
    h.position.copy(center);h.position.x-=.87-.11*askName;h.position.y=zone.ground(h.position.x,h.position.z);
    tin.visible=false;if(kid)kid.o.visible=false;
    av.visible=true;av.position.copy(center);av.position.x+=.85-.12*reach;av.position.y=zone.ground(av.position.x,av.position.z);
    av.rotation.y=-1.36;h.rotation.y=1.37;
   }
   if(headBone){
    (film.baseHead??=new T.Quaternion()).copy(headBone.quaternion);
    headBone.rotateX(.025*breath+.05*nod+(sit?-.07:.14*lift-.045));
    headBone.rotateY(sit?-.34*last-.26*wave(10,13,16,21,m):.055+.035*cos(t*.8));
    headBone.rotateZ(.045*sin(t*1.1)+.10*askName);
   }
   const tap=wave(189.03,189.30,189.34,189.48,m)+wave(189.79,190.06,190.10,190.24,m);
   if(sit&&tapArm){
    (film.armBase??=new T.Quaternion()).copy(tapArm.quaternion);
    tapArm.rotateX(.22*tap);
   }
   const blink=(t,d)=>1-S(.018,.128,Math.abs((t+.13)%d-.13));
   for(const o of faces){
    const dict=o.morphTargetDictionary,weights=o.morphTargetInfluences;
    if(dict.Blink!=null)weights[dict.Blink]=Math.max(blink(t+.17,4.34),.54*tremble,.95*S(193,194.8,m));
    if(dict.Smile!=null)weights[dict.Smile]=clamp(.09+smile*.78+(boy?.13*talking*(1+sin(t*14)):0)+S(185,191,m)*.63);
    if(dict.Hurt!=null)weights[dict.Hurt]=.67*tremble+.35*wave(47,51,56,60,t);
   }
   const sing=sit&&m>=20&&m<132;
   const cry63=S(191.7,193.8,m),sob63=cry63*(.5+.5*sin(m*6.1+.75*sin(3*m)));
   const shut=blink(t+1.8,3.83)>.32||reach>.8&&age>2||sing&&sin(.67*t)>.22||wave(170,172,175,177,m)>.7;
   const open=sing?sin(t*7.3)>.06:speaking&&talking>.35&&sin(t*13.5)+.4*sin(t*7.2)>.1;
   if(sit&&branchReady){
    // Absolute samples keep hair, breathing and knees in sync after pause or seeking.
    const {head,chest,arm,fore,hand,mesh,mx}=kid;
    for(const part of [head,chest,arm,fore,hand])part.bone.quaternion.copy(part.base);
    mx.setTime(m%5.4);
    const worry=wave(142,150,199,204,m),listen=wave(150,154,157,162,m);
    const reachEar=wave(141.8,145,146.5,151,m),down=wave(163,169,177,180,m)+wave(194,198,200,202,m);
    const follow=0;
    head.bone.rotateY(.53*last+.31*wave(12,14,18,21,m)+.14*follow);
    head.bone.rotateX(-.04+.105*nod*(speaking?1:.15)+.25*down-.23*follow-.095*sing+.43*cry63+.054*sob63);
    head.bone.rotateZ(.06*sing*breath-.07*worry+.036*listen);
    chest.bone.rotateX(.095*down+.025*worry*sin(5*m)+.21*cry63+.053*sob63);
    chest.bone.rotateY(.115*last);chest.bone.rotateZ(.085*worry+.222*reachEar);
    arm.bone.rotateOnWorldAxis(axisZ,1.48*reachEar);
    arm.bone.rotateOnWorldAxis(axisX,-.33*reachEar);
    fore.bone.rotateY(.55*reachEar);
    hand.bone.rotateZ(.12*reachEar);
    const {Blink,Sing,Quiet}=mesh.morphTargetDictionary,blend=mesh.morphTargetInfluences;
    blend[Blink]=Math.max(blink(t+1.8,3.83),.98*wave(170,171,172.5,173.5,m),.75*wave(194,195,196,197,m),sing?S(.48,.85,sin(.67*t)):0);
    blend[Sing]=sing?.45+.39*sin(t*6.2):speaking?talking*(.5+.44*sin(t*13.2)):0;
    blend[Quiet]=Math.max(.94*worry,cry63);
    blend[Blink]=Math.max(blend[Blink],cry63);
    blend[Sing]*=1-cry63;
    if(!drop.parent)head.bone.add(drop);
    if(!twin63.parent)head.bone.add(twin63);
    if(cry63>0){
     for(const [side,d] of [[-1,drop],[1,twin63]]){
      const f=((m-191.7)/1.52+(side===1?.43:0))%1;
      d.visible=true;d.position.set(side*.062,.111-.15*f*f,.155-.013*f);
      const size=.011*cry63*wave(0,.2,.75,1,f);d.scale.set(size,size*(1+f),size*.72);
     }
     return;
    }
    twin63.visible=false;
    const tear=S(170,174.8,m);
    drop.visible=tear>0&&tear<1;
    if(drop.visible){
     drop.position.set(-.062,.111-.104*tear*tear,.154-.008*tear);
     const size=.009*wave(170,171.7,174,174.8,m);drop.scale.set(size,.96*size*(1+tear),size*.72);
    }
    return;
   }
   const mood=[shut?(smile>.4?1:3):smile>.48?null:0,open?(smile>.55?2:1):smile>.2?0:null];
   if(m>=164&&m<198&&!shut)mood[0]=12;
   if(cry63>.1){mood[0]=3;mood[1]=1;g.torso.rotation.x=.27}
   const mark=(sit?'child':'elder')+mood.join('/');if(mark!==film.face){film.face=mark;faceMat.map=faceMat.emissiveMap=face(...mood)}
   g.hips.position.y=gs+.005*breath;
   const knock=tap;
   g.torso.rotation.x=.085+.018*breath+lift*.10+reach*.14+(speaking?.039*nod:0)+.16*wave(139,145,186,191,m);
   g.head.rotation.set(-.115+.04*sin(t*1.4)+.078*nod+.16*lift+.53*cry63+.05*sob63-.08*askName-(sit?.20:0),sit?.40*last+.05*breath:-.006+.048*sin(t*.7),.062*cos(t*.8)-.11*reach+.055*sing*breath);
   for(let j=0;j<2;j++){
    const side=j?1:-1;
    g.legs[j].rotation.x=sit?-1.33+.096*sin(t*1.78+j)*(1-last):0;
    g.arms[j].rotation.set(-.16-.055*sin(t*2+j)-lift*1.16-(j?reach*.46:reach*1.42)-(sit?.63+.68*last*j-.47*knock:0)-(speaking?.19*nod:.02),-side*lift*.28,side*(.14+.18*reach+.025*breath));
   }
  }
  function blossoms(m){
   petal.visible=m>=139&&m<149;
   if(petal.visible){
    const fall=1-S(139,142.4,m),slip=S(145.6,149,m);
    petal.position.set(.012-.082*fall+.16*slip,.629+.32*fall-.35*slip,.202+.04*fall+.06*slip);
    petal.rotation.set(.2+4*slip,.28+2*fall,.45+7*fall-4*slip);
    const k=.021*wave(139,140,148,149,m);petal.scale.set(k,.64*k,.23*k);
   }
   dust.visible=m>=198;
   if(dust.visible){
    dust.material.uniforms.seconds.value=m;
    dust.material.uniforms.heightPx.value=document.getElementById('c')?.height||innerHeight;
   }
   film.fade=S(193.6,198.4,m);
   for(const mask of depthPass){
    mask.visible=film.fade>0&&film.fade<1;
    mask.parent.renderOrder=mask.visible?2:mask.userData.previousOrder;
   }
   api.shine.value=.044*S(143,149,m)+.095*S(174,190,m)+.86*S(191.9,195.35,m);
   film.dawn=S(192,212,m)*.85;
   h.visible=m<198.4;fx.visible=m>=139;if(!fx.visible){zone.openTree33(0);return}
   const full=S(201,214,m);zone.openTree33(full);
   glow.position.copy(h.position);glow.position.y+=.88;glow.position.addScaledVector(front,-.39);
   glow.scale.setScalar(2.35+1.34*film.fade+.11*sin(m*3));glow.material.opacity=.20*wave(184,192,196,199.8,m)+.36*wave(193,195.9,196.38,199.6,m);
   release48(m);
   for(let j=0;j<54;j++){
    const span=(j%2?1:-1)*j*.054-.38,u=(j*13%17)*.33,k=(.032+.015*cos(j*1.83))*S(199.5+j*.164,200.8+j*.164,m);
    tmp.copy(seat).addScaledVector(right,span+.052*sin(j*2.3)).addScaledVector(front,.21*cos(u));
    tmp.y+=-.188+.075*sin(u)+.085*span*span-.045*span;
    for(let b=0;b<5;b++){
     const a=u+b*2*PI/5;doll.position.copy(tmp);doll.position.x+=k*cos(a);doll.position.y+=k*sin(a);
     doll.rotation.set(.22*cos(u),.23*sin(u),a);doll.scale.set(k,k*.65,k*.25);
     doll.updateMatrix();sprays.setMatrixAt(j*5+b,doll.matrix);
    }
   }
   sprays.instanceMatrix.needsUpdate=true;
  }

  function frame(cam,t,m,sit){
   const narrow=cam.aspect<.94;
   cam.clearViewOffset();cam.near=.06;cam.far=Math.max(cam.far,470);
   cam.fov=narrow?55:39;
   if(!sit){
    // One locked two-shot. No oscillation or speaker-driven zoom.
    const dist=narrow?Math.max(5.45,2.72/cam.aspect):3.53;
    target.copy(center);target.y+=.90;
    cam.position.copy(center);cam.position.y+=1.16;cam.position.z+=dist;
   }else if(m<142.25){
    // The same two silhouettes frame the moon before and after the memoir.
    const d=narrow?5.1:5.55;
    target.copy(seat).addScaledVector(right,narrow?-.1:-.37);target.y+=1.12;
    cam.position.copy(seat).addScaledVector(front,-d).addScaledVector(right,narrow?-.31:-1.44);
    cam.position.y+=.32;
    cam.fov=narrow?64:52;
   }else if(m<198.45){
    const push=S(154,189,m),d=(narrow?Math.max(4.65,2.10/cam.aspect):3.26)-.16*push;
    target.copy(seat);target.y+=.355;
    cam.position.copy(seat).addScaledVector(front,d).addScaledVector(right,-.24);
    cam.position.y+=.87;
    cam.fov=narrow?63:47;
   }else{
    // Cut when the last light leaves Shiming. Stay on one side of the tree throughout the pullback.
    const wide=S(198.45,214,m),d=(narrow?30:17)+(narrow?54:32)*wide;
    target.set(-5*(1-wide),seat.y+2.05+2.2*wide,2*(1-wide));
    cam.position.set(-.54*d,seat.y+1.85+5.2*wide,.842*d+4);
    cam.fov=narrow?64:53;
   }
   cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  }
  function draw(now,dt,cam){
   if(stopped||!gate.hidden)return;
   const delta=Math.max(0,Math.min(.24,(now-now0)/1000));now0=now;
   if(running){
    if(!playing){time+=delta;if(time>=cue)begin()}
     else if(silent||music.ended||music.duration>0&&music.currentTime>=music.duration-.02)time+=delta;
     else time=cue+music.currentTime;
   }
   const m=time-cue,lines=playing?song:prose,clock=playing?m:time,i=mode(lines,clock),entry=lines[i],age=clock-entry[0];
   const sit=m>=9.8;
   film.music=playing||music.muted||!running?0:1-S(cue-1.4,cue,time);paint(time,m,i,entry,age);
   act(time,m,i,entry,age,sit);frame(cam,time,m,sit);melody63(m);blossoms(m);
   if(m>=189&&m<191.6){
     if(!film.tap1&&m>=189.45){film.tap1=true;if(!music.muted)knock40?.(0)}
     if(!film.tap2&&m>=190.21){film.tap2=true;if(!music.muted)knock40?.(1)}
   }
   if(!closeQueued&&m>=216){closeQueued=true;queueMicrotask(()=>end(true))}
  }
 };
};
