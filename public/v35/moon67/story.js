// The lunch tin and chime gallery use the live models. Only the tin needs an overlay pass.
window.moonStory48=function({T,R,MQ,player,stop,sound48,play,night49}){
 const {sin,cos,PI,max,min}=Math,V=(...a)=>new T.Vector3(...a);
 const clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 function layer(id,content){
  stop();player.path=[];player.target.copy(player.pos);window.moonBusy29=true;
  const root=document.createElement('section');root.id=id;
  root.innerHTML='<style>body.story48>*:not(#c):not(#'+id+'):not(script):not(style){visibility:hidden!important}#'+id+'{position:fixed;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;z-index:2147483000;text-align:center;color:#fff5d1;text-shadow:0 1px 5px #170a24;font:600 16px/1.6 "Microsoft JhengHei",sans-serif}#'+id+' button{font:inherit;border-radius:26px;min-height:44px;padding:6px 20px;border:1px solid #ce9e5a;color:#ffeac2;background:#24172bdb;cursor:pointer;touch-action:none}</style>'+content;
  document.body.append(root);document.body.classList.add('story48');
  return root;
 }
 function unlock(root){root.remove();document.body.classList.remove('story48');stop();window.moonBusy29=false}
 MQ.bento48=done=>{
  if(R.bento48||window.moonBusy29)return;
  const root=layer('bento48',`<div style="position:absolute;top:10%;width:100%;letter-spacing:.28em;color:#ffd287">──　獲得任務物品　──</div>
  <div style="position:absolute;top:68%;width:100%"><strong style="font:700 clamp(21px,4.7vmin,42px)/1.35 'PMingLiU',serif;letter-spacing:.16em">晴子的便當盒</strong><div style="font-size:14px;color:#ffe6b5;letter-spacing:.16em">天后公學校　・　三年</div>
  <button disabled style="transition:opacity .3s;margin-top:2vh;opacity:0">打開看看</button></div>`);
  const world=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,.1,30),pivot=new T.Group();
  ortho.position.z=8;
  const item=R.api.models.Lunchbox.clone(true);item.position.set(0,0,0);item.visible=true;
  const box=new T.Box3().setFromObject(item);item.position.sub(box.getCenter(V()));pivot.add(item);
  const light=new T.DirectionalLight(0xffefd0,.95);light.position.set(2,4,3);
  const rim=new T.DirectionalLight(0xffc790,.7);rim.position.set(-2,1,-4);
  world.add(pivot,light,rim,new T.HemisphereLight(0xfff5ff,0xe0ccc0,.98));
  const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{aspect:{value:1},time:{value:0}},
    vertexShader:'varying vec2 st;void main(){st=position.xy;gl_Position=vec4(st,.999,1.);}',
    fragmentShader:`varying vec2 st;uniform float aspect,time;
    void main(){
      vec2 p=(st-vec2(0.,.03))*vec2(aspect,1.)/min(aspect,1.);
      float r=length(p),a=atan(p.y,p.x);
      float gleam=.35+.22*pow(abs(sin(a*7.+time*.41)),9.)+.12*pow(abs(cos(a*13.-time*.23)),6.);
      vec3 base=vec3(.043,.047,.133)+vec3(.92,.648,.29)*gleam*exp(-3.85*r*r);
      gl_FragColor=vec4(base,.77*smoothstep(0.,.38,time));}`}));
  bg.renderOrder=-10;bg.frustumCulled=false;world.add(bg);
  const btn=root.querySelector('button'),size=.87/box.getSize(V()).x;
  let clock=0,last=performance.now();
  const next=e=>{if(e.code==='Enter'||e.code==='Space'){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)btn.click()}};
  window.addEventListener('keydown',next,true);
  btn.onclick=()=>{window.removeEventListener('keydown',next,true);bg.geometry.dispose();bg.material.dispose();R.bento48=null;unlock(root);done()};
  play('G');
  R.bento48={draw(now,cam,render){
    if(!document.hidden)clock+=min(.085,(now-last)*.001);last=now;
    const w=cam.aspect;ortho.top=max(1,1/w);ortho.bottom=-ortho.top;ortho.right=max(1,w);ortho.left=-ortho.right;ortho.updateProjectionMatrix();
    const u=smooth(clock/2.54);
    pivot.rotation.set(.48+.1*sin(u*PI),-.33+u*2*PI,-.055,'XYZ');
    pivot.position.y=.03*ortho.top-.26*(1-smooth(clock/.42))+.015*sin(2*clock);
    pivot.scale.setScalar(size*(.02+.98*smooth(clock/.53)));
    bg.material.uniforms.time.value=clock;bg.material.uniforms.aspect.value=w;
    if(btn.disabled&&u===1){btn.disabled=false;btn.style.opacity=1}
    render(world,ortho);
  }};
 };

 // Bronze-and-glass partials, spatially panned. All ringing uses the game's effects volume.
 const {winds,chimes}=R.zone.story,rows=[3,1,6],pitch=[784,880,988,1175,1319];
 const p=V(),mat=new T.Matrix4();
 const center=(id,j=1)=>{const inst=winds[j][0];inst.getMatrixAt(id,mat);return p.setFromMatrixPosition(mat).applyMatrix4(inst.matrixWorld)};
 function ring(id,level,pan){night49.glass(pitch[id%5]*(1+.002*(id%3)),level,pan)}
 const idFor=(j)=>rows[j]*9+[5,2,6][j];
 let quiet=-1,nextSoft=0,nextLoud=0,previous=-1;
 function update(t,cam){
   const main=MQ.st('moon_main'),job=MQ.st('moon_s02');
   const shadow=MQ.st('moon_shadow');
   const i=shadow&&!shadow.done&&shadow.s===4?0:main&&!main.done&&main.s===3&&main.favour48?main.favour48-1:job?.done?3:job?.s??-1;
   if(i!==quiet){
     quiet=i;nextLoud=0;previous=-1;
     rows.forEach((row,j)=>chimes[idFor(j)][6]=i>j?.025:i===j?2.45:1);
   }
   if(R.k!=='moon'||R.film33||document.hidden||Math.hypot(player.pos.x-2934,player.pos.y+20)>14)return;
   if(t>nextSoft){
     const id=Math.floor(Math.random()*chimes.length);
     if(id!==idFor(i)&&chimes[id][6]!==.025){
      const c=chimes[id],d=Math.hypot(c[0]+3000-player.pos.x,c[2]-player.pos.y);
      const x=center(id).project(cam).x;
      ring(id,.038*clamp(1-d/16),x*.77);
     }
     nextSoft=t+.38+Math.random()*.72;
   }
   if(i<0||i>=3)return;
   const id=idFor(i),c=chimes[id],d=Math.hypot(c[0]+3000-player.pos.x,c[2]-player.pos.y);
   const side=center(id).project(cam).x,now=sin(3.22*t+c[4]);
   if(d<8&&t>=nextLoud&&now*previous<=0&&!R.wind48?.holding){
     ring(id,.11*clamp((9-d)/6),side);nextLoud=t+1.32;
   }
   previous=now;
 }

 MQ.mini('wind48',(st,cb)=>{
  if(window.moonBusy29)return;
  const i=st.index48,row=rows[i],id=idFor(i),anchor=chimes[row*9+4];
  const root=layer('wind48',`<style>
    #wind48{background:linear-gradient(#0c11236e,transparent 20%,transparent 78%,#0f122584)}
    #wind48 .exit48{position:absolute;top:max(env(safe-area-inset-top),14px);right:4%;font-size:14px}
    #wind48 .guide48{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#191426ce;border-radius:24px;width:max-content;max-width:84vw;padding:9px 16px;font-size:15px;pointer-events:none}
    #wind48 .timer48{position:absolute;top:0;height:5px;background:#ffda7e;box-shadow:0 0 13px #ffa935}
    #wind48 strong{position:absolute;top:max(env(safe-area-inset-top),20px);left:5%;font-size:17px;color:#ffda86}
   </style><strong>風鈴林　${st.shard49?"紙尾裡的黑影":(i+1)+" / 3"}</strong><button class="exit48">回到林道</button><div class="guide48"></div><div class="timer48"></div>`);
  const text=root.querySelector('.guide48'),bar=root.querySelector('.timer48'),exit=root.querySelector('button');
  const hint='聽聽看，按住最響的那枚兩秒。';
  text.textContent='往上滑或按 ↑，抬頭聽聽看。';
  let angle=0,slide=0,held=null,turn=null,start=0,closed=false,left=0,right=0,up=0,down=0;
  const base=V(anchor[0],anchor[1]-1,anchor[2]),along=V(.61394,0,-.78935),across=V(.78935,0,.61394);
  const view=V(),tmp=V();
  function aim(cam,dt){
   if(up||down||left||right)move((right-left)*dt*2.6,(up-down)*dt);
   const portrait=cam.aspect<1,zoom=portrait?2.9:2.1;
   cam.near=.08;cam.fov=portrait?74:max(50,85/cam.aspect);
   cam.position.copy(base).addScaledVector(along,-zoom).addScaledVector(across,slide*.54);
   cam.position.y-=1.75;
   view.copy(base).addScaledVector(across,slide);
   view.y-=(1-angle)*2.36;
   cam.lookAt(view);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
   if(held!=null){
     const f=clamp((performance.now()-start)/2000);
     bar.style.width=f*100+'%';chimes[id][6]=.03;
     if(f>=1){held=null;close(true)}
   }
  }
  function move(x,y){
    if(held!=null)return;
    slide=Math.min(1.9,max(-1.9,slide+x));angle=clamp(angle+1.7*y);
    text.textContent=angle<.7?'往上滑或按 ↑，抬頭聽聽看。':innerWidth<innerHeight?'左右拖動找聲音，按住最響的風鈴。':hint;
  }
  const reset=()=>{if(held!=null&&!closed){chimes[id][6]=2.45;text.textContent='再按久一點，等它安靜。'}
    held=turn=null;up=down=left=right=0;bar.style.width='0'};
  function close(ok){
    if(closed)return;closed=true;reset();chimes[id][6]=ok?.025:2.45;
    window.removeEventListener('blur',reset);document.removeEventListener('visibilitychange',reset);
    window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true);
    R.wind48=null;unlock(root);cb(ok);
  }
  function key(e){
   const v=Number(e.type==='keydown');
   if(e.code==='Escape'){close(false);return}
   if(e.code==='ArrowUp'||e.code==='KeyW')up=v;
   else if(e.code==='ArrowDown'||e.code==='KeyS')down=v;
   else if(e.code==='ArrowLeft'||e.code==='KeyA')left=v;
   else if(e.code==='ArrowRight'||e.code==='KeyD')right=v;
   else return;
   e.preventDefault();e.stopImmediatePropagation();
  }
  window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);
  window.addEventListener('blur',reset);document.addEventListener('visibilitychange',reset);
  root.oncontextmenu=e=>e.preventDefault();
  root.onwheel=e=>{e.preventDefault();move(0,-e.deltaY*.0018)};
  exit.onclick=()=>close(false);
  // Match the actual moving shells and their paper strips in screen space.
  // Choose the nearest one to the pointer, not the loudest or the closest quest marker.
  function pick(e){
   let best=1,chosen=-1;
   for(let j=row*9;j<row*9+9;j++){
     for(const k of [1,5]){
       const c=center(j,k);tmp.copy(c).project(R.cam);
       if(tmp.z<-1||tmp.z>1)continue;
       const size=innerHeight*R.cam.projectionMatrix.elements[5]*.5/R.cam.position.distanceTo(c);
       const x=(1+tmp.x)*.5*innerWidth-e.clientX,y=(1-tmp.y)*.5*innerHeight-e.clientY;
       const d=Math.hypot(x/max(15,size*(k===1?.23:.13)),y/max(17,size*(k===1?.22:.29)));
       if(d<best){best=d;chosen=j}
     }
   }
   return chosen;
  }
  root.onpointerdown=e=>{
   if(e.target===exit||e.button>0||turn||held!=null)return;
   root.setPointerCapture(e.pointerId);
   const hit=angle>=.7?pick(e):-1;
   if(hit===id){held=e.pointerId;start=performance.now();text.textContent='輕輕按住，別放開……';return}
   if(hit!==-1){ring(hit,.044,0);text.textContent='這枚聲音很輕，再聽一聽。'}
   turn={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  root.onpointermove=e=>{
   if(turn?.id!==e.pointerId)return;
   move((turn.x-e.clientX)*4.6/innerWidth,(turn.y-e.clientY)*1.7/innerHeight);
   turn.x=e.clientX;turn.y=e.clientY;
  };
  root.onlostpointercapture=root.onpointerup=root.onpointercancel=e=>{
   if(held===e.pointerId||turn?.id===e.pointerId)reset();
  };
  R.wind48={aim,get holding(){return held!=null}};
 });
 return update;
};
