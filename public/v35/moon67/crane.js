// Moon Cliff • one origami model for the flight and its wearable souvenir.
// The flight borrows the existing hill camera and terrain. No extra renderer.
window.moonCrane48=function({T,R,player,stop,play,hush}){
 const {sin,cos,PI,abs,exp,min,max}=Math, clamp=(x,a=0,b=1)=>min(b,max(a,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}, V=(...p)=>new T.Vector3(...p);
 const paper=()=>Hill60.paper(T);
 function launch(st,cb){
   if(window.moonBusy29||R.k!=='moon'||R.crane48)return;
   stop();player.path=[];player.target.copy(player.pos);window.moonBusy29=true;
   const root=document.createElement('section');root.id='crane48';root.setAttribute('aria-label','月崖的紙鶴');
   root.innerHTML=`<style>
    body.flying48>*:not(#c):not(#crane48):not(script):not(style){visibility:hidden!important}
    #crane48{position:fixed;inset:0;z-index:2147483100;color:#fff2d5;overflow:hidden;user-select:none;touch-action:none;-webkit-touch-callout:none;text-align:center;font:600 16px/1.55 "Microsoft JhengHei",sans-serif;background:linear-gradient(#17152c6b,transparent 23%,transparent 73%,#0c0b234a);--pad:max(14px,env(safe-area-inset-top))}
    #crane48 [hidden]{display:none!important}#crane48 button{touch-action:none;color:#fff0c6;background:#281b28c9;border:1px solid #f3c77b91;font:inherit;border-radius:28px;padding:9px 19px;min-height:44px;cursor:pointer}
    #crane48 .exit48{position:absolute;top:var(--pad);right:14px;font-size:14px;padding:7px 14px}
    #crane48 .meter48{position:absolute;left:16px;top:var(--pad);letter-spacing:.13em;text-shadow:0 2px 4px #210f30;text-align:left}
    #crane48 .meter48 small{display:block;font-size:12px;letter-spacing:.25em;color:#ffda9d}
    #crane48 .track48{position:absolute;top:var(--pad);left:50%;transform:translateX(-50%);width:min(320px,42%);padding:8px 14px;border-radius:22px;background:#1e1d34ca;box-shadow:0 0 0 1px #f7da9f66;font-size:14px}
    #crane48 .track48 div{height:5px;margin:10px 10px 6px;position:relative;background:#fff2d84d;border-radius:4px}
    #crane48 .track48 i{position:absolute;top:-3px;height:11px;background:#ffcc68;border-radius:8px;box-shadow:0 0 10px #ffd888aa}
    #crane48 .track48 b{position:absolute;width:11px;height:11px;top:-4px;transform:translateX(-50%) rotate(45deg);background:#fff;border:1px solid #3a2435;box-shadow:0 0 8px #fff}
    #crane48 .note48{position:absolute;left:50%;bottom:max(22px,env(safe-area-inset-bottom));transform:translateX(-50%);color:#ffe5af;text-shadow:0 1px 3px #10091a;width:min(88vw,470px);border-radius:26px;padding:12px 19px;background:linear-gradient(130deg,#39242ce8,#17182ee6);border:1px solid #e9bc78a0;box-shadow:inset 0 0 0 4px #291b2144,0 8px 30px #0b0c292d;box-sizing:border-box}
    #crane48 .note48 strong{display:block;font:700 21px/1.45 "PMingLiU",serif;letter-spacing:.13em}
    #crane48 p{margin:4px 0 10px;font-size:15px;white-space:pre-line;color:#fffbec}#crane48 .go48{min-width:130px;border:none;color:#381c16;background:linear-gradient(#ffe2a2,#eeae4f)}
    #crane48 .pad48{position:absolute;bottom:max(22px,env(safe-area-inset-bottom));border-radius:50%;width:66px;height:66px;font-size:27px;padding:0}
    #crane48 .pad48.on{color:#371e22;background:#ffd88c}
    #crane48 .tip48{position:absolute;bottom:max(32px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);max-width:calc(100vw - 195px);width:max-content;font-size:14px;color:#fff5d5;text-shadow:0 1px 4px #1b1532;background:#14142aaf;border-radius:18px;padding:6px 12px}
    @media(max-width:680px){#crane48 .track48{top:calc(var(--pad) + 56px);width:69%}#crane48 .tip48{font-size:13px}#crane48 .note48{padding:16px}}
    @media(max-height:480px){#crane48 .note48{bottom:8px;width:94vw;max-width:560px;padding:7px 16px}#crane48 .note48 strong{font-size:16px}#crane48 p{font-size:13px;margin:2px 0 4px}#crane48 .go48{padding:5px 16px;min-height:36px}#crane48 .pad48{bottom:10px}}
   </style>
   <div class="meter48"><small>望 月 丘 陵</small>月崖的紙鶴</div><button class="exit48">回月崖</button>
   <div class="track48" hidden><span></span><div><i></i><b></b></div></div>
   <div class="note48"><strong>給小鹿的信</strong><p>按住左右鍵或畫面兩側的箭頭轉向。\n讓白菱形移進金色區，順著花瓣飛到老櫻樹。</p><button class="go48">放飛紙鶴</button></div>
   <div class="flying" hidden><button class="pad48" style="left:5%" aria-label="往左飛">←</button><button class="pad48" style="right:5%" aria-label="往右飛">→</button><div class="tip48"></div></div>`;
   document.body.appendChild(root);document.body.classList.add('flying48');
   const $=sel=>root.querySelector(sel),info=$('.note48'),go=$('.go48'),track=$('.track48'),pads=[...root.querySelectorAll('.pad48')];
   const group=new T.Group(),bird=paper();group.name='月崖・風中的信';R.sc.add(group);group.add(bird);
   // The destination follows the actual upper blossom cluster of the hero tree.
   const sites=R.zone.branchSites42,perch=V(0,31,-6),test=V();let best=-Infinity;
   for(let j=0;j<sites.count;j+=7){
     test.fromBufferAttribute(sites,j);
     const score=test.y-.74*test.z-.4*abs(test.x);
     if(score>best&&test.z< -1){best=score;perch.copy(test);}
   }
   perch.add(V(0,.66,-.38));
   const petal=new T.Shape();petal.moveTo(0,-1);petal.quadraticCurveTo(-1.02,.37,-.27,.89);petal.lineTo(0,.58);petal.lineTo(.27,.89);petal.quadraticCurveTo(1.02,.37,0,-1);
   const particles=new T.InstancedMesh(new T.ShapeGeometry(petal,5),new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false}),126);
   const dummy=new T.Object3D();particles.frustumCulled=false;group.add(particles);
   [0xffbaa8,0xffe7bd,0xfff9e6,0xff849e].forEach((hex,k)=>{const c=new T.Color(hex);for(let j=k;j<126;j+=4)particles.setColorAt(j,c)});
   // Two thin, tapering gilded streamers spiral around the rising blossom column.
   const ribbons=new T.BufferGeometry(),p=[],idx=[],colors=[];
   for(let h=0;h<2;h++)for(let i=0;i<=60;i++){
     const u=i/60,a=u*7.9+PI*h,r=1.12+.74*u,offset=sin(PI*u)**1.3*.064,j=p.length/3;
     for(let s of [-1,1]){p.push(sin(a)*r,u*5.4-2.7+s*offset,cos(a)*r);colors.push(1,.63+.24*u,.24+.48*u)}
     if(i)idx.push(j-2,j-1,j,j-1,j,j+1);
   }
   ribbons.setAttribute('position',new T.Float32BufferAttribute(p,3));ribbons.setAttribute('color',new T.Float32BufferAttribute(colors,3));ribbons.setIndex(idx);
   const swirl=new T.Mesh(ribbons,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.9,vertexColors:true,depthWrite:false}));group.add(swirl);

   // Screen right points along -X. Wind columns rise from the valley to the canopy.
   const marks=[-69,-52,-35,-18],sign=Math.random()<.5?-1:1;
   const centers=[-4,4.25,-4.8,3.7].map(n=>sign*n),notes=['C','D','E','G'];
   const start=-84.8,fall=z=>18.25-.072*(z-start);
   let phase='ready',stage=0,lane=0,v=0,z=start,t=0,land=0,misses=0,flash=0;
   let back=0,from=start,held=[false,false],touch=[null,null],bank=0;
   const wind=()=>centers[stage]+(.35+stage*.16)*sin(t*1.42+stage*2.3);
   const width=()=>1.8-.18*stage+min(misses,4)*.23;
   const show=(title,words,label)=>{
     info.hidden=false;track.hidden=$('.flying').hidden=true;
     $('strong').textContent=title;$('p').textContent=words;go.textContent=label;
   };
   const press=()=>pads.forEach((a,i)=>a.classList.toggle('on',held[i]||touch[i]!=null));
   const release=()=>{held.fill(false);touch.fill(null);press()};
   function close(ok){
     if(phase==='closed')return;
     phase='closed';release();
     window.removeEventListener('keydown',keys,true);window.removeEventListener('keyup',keys,true);
     window.removeEventListener('blur',release);document.removeEventListener('visibilitychange',release);
     group.removeFromParent?.();if(group.parent)group.parent.remove(group);
     for(const o of [particles,swirl]){o.dispose?.();o.geometry.dispose();o.material.dispose()}
     root.remove();document.body.classList.remove('flying48');
     R.crane48=null;stop();window.moonBusy29=false;hush();cb(ok);
   }
   function keys(e){
     const i=['ArrowLeft','KeyA'].includes(e.code)?0:['ArrowRight','KeyD'].includes(e.code)?1:-1;
     if(i<0&&!['Escape','Space','Enter','KeyW','KeyS','ArrowUp','ArrowDown','KeyF'].includes(e.code))return;
     e.preventDefault();e.stopImmediatePropagation();
     if(i>=0){held[i]=e.type==='keydown';press()}
     if(e.type!=='keydown'||e.repeat)return;
     if(e.code==='Escape')close(false);
     else if(!info.hidden&&(e.code==='Space'||e.code==='Enter'))go.click();
   }
   pads.forEach((a,i)=>{
     a.onpointerdown=e=>{
       if(touch[i]!=null)return;
       e.preventDefault();a.setPointerCapture(e.pointerId);touch[i]=e.pointerId;press();
     };
     a.onlostpointercapture=a.onpointercancel=a.onpointerup=e=>{if(touch[i]===e.pointerId){touch[i]=null;press()}};
   });
   window.addEventListener('keydown',keys,true);window.addEventListener('keyup',keys,true);
   window.addEventListener('blur',release);document.addEventListener('visibilitychange',release);
   $('.exit48').onclick=()=>close(false);
   go.onclick=()=>{
     if(phase==='letter'){close(true);return}
     if(phase!=='ready'&&phase!=='retry')return;
     phase='flight';info.hidden=true;track.hidden=$('.flying').hidden=false;
     z=from;lane=back;v=bank=flash=0;release();
   };
   const finalStart=V(),eye0=V(),aim0=V(),aim=V(),eye=V(),focus=V();
   const meter=$('.track48 span'),bar=$('.track48 i'),dot=$('.track48 b'),tip=$('.tip48');
   function tick(dt){
     const steer=Number(held[1]||touch[1]!=null)-Number(held[0]||touch[0]!=null);
     const gust=(.34+.29*stage)*sin(1.83*t+.6*stage);
     v+=(5.1*steer+gust-v)*(1-exp(-dt*5.6));
     lane=clamp(lane+v*dt,-9,9);z+=dt*(3.55+.17*stage);
     if(z>=marks[stage]-1.25&&abs(lane-wind())<=width()){
       play(notes[stage]);back=lane;from=z;stage++;flash=1.25;misses=0;
       if(stage===4){
         phase='landing';release();track.hidden=$('.flying').hidden=true;
         finalStart.copy(bird.position);eye0.copy(eye);aim0.copy(aim);
       }
     }else if(z>marks[stage]+1.25){
       phase='retry';misses++;release();
       show('風從'+(lane<wind()?'右':'左')+'邊溜走了','鬆開方向鍵會再滑一小段，試著早點放手。\n'+(stage?'前面 '+stage+' 股風都留著，從上一股風繼續。':'看著花瓣，把白菱形留在金色區裡。'),stage?'從上一股風繼續':'再飛一次');
     }
   }
   const label=(el,s)=>{if(el.textContent!==s)el.textContent=s};
   function draw(now,dt,cam){
     if(phase==='closed')return;
     if(document.hidden)dt=0;
     const portrait=cam.aspect<.8;
     t+=dt;flash=max(0,flash-dt);
     if(phase==='flight')tick(dt);
     const flying=phase==='flight',arrived=stage===marks.length;
     const target=arrived?0:wind(),x=-target;
     const goal=arrived?perch.z:marks[stage],y=arrived?perch.y:fall(goal)+4.9*stage;
     if(flying){
       bar.style.left=((target-width()+9)/18*100)+'%';bar.style.width=width()/9*100+'%';dot.style.left=(lane+9)/18*100+'%';
       label(meter,'第 '+(stage+1)+' 股風　'+Math.max(0,Math.ceil(goal-z))+' 公尺');
       const ok=abs(lane-target)<=width();
       label(tip,flash>0?'接住了！順風往上飛':ok?'保持方向，等風托起紙鶴':lane<target?'往右，靠近花瓣 →':'← 往左，靠近花瓣');
     }
     cam.fov=portrait?65:51;
     if(!arrived){
       const lift=stage?ease((z-from)/5.2):1;
       const rest=phase==='ready';
       bank+=((flying?v*.068:0)-bank)*(1-exp(-dt*5));
       bird.position.set(-lane,fall(z)+4.9*(stage-1+lift)+.094*sin(2*t),z);
       bird.rotation.set(.03-.42*sin(lift*PI),-bank,bank);
       bird.userData.fold(t,sin(lift*PI));
       const dist=portrait?6.9:5.4;
       eye.set(-lane*.81,bird.position.y+(rest?1.2:1.95),z-dist);
       aim.set(-lane*.76,bird.position.y+(rest?-1.85:.43),z+5);
     }else{
       land=clamp(land+dt/4.2);const u=ease(land),arc=sin(PI*land);
       bird.position.lerpVectors(finalStart,perch,u);bird.position.y+=arc*3.95+.07*sin(3*t);
       bird.rotation.set(-.4*arc,1.18*u,bank*(1-u)-.18*arc);bird.userData.fold(t,arc);
       focus.copy(perch);focus.x+=3.1;focus.y+=1.45;focus.z-=portrait?5.5:3.9;
       eye.lerpVectors(eye0,focus,u);eye.y+=arc*3.5;
       focus.copy(perch);focus.y-=portrait?1.25:.72;
       aim.lerpVectors(aim0,focus,u);aim.y+=arc*3.9;
       if(land>=1&&phase==='landing'){
         phase='letter';play('A');
         show('紙翅上有兩行小字','小鹿，孫女問我，北斗七星怎麼有八顆？\n我跟她說，多的那顆是你。　晴子','回去告訴佐藤爺爺');
       }
     }
     cam.position.copy(eye);cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
     swirl.visible=!arrived;swirl.position.set(x,y+1,goal);swirl.rotation.y=t*1.5;
     for(let j=0;j<126;j++){
       const u=(j*.618+t*(.24+.04*(j%4)))%1,a=j*3.34+t*1.48;
       if(j<96&&!arrived){
         const r=.58+(j%7)*.182+.52*u;
         dummy.position.set(x+r*sin(a),y+u*7-2.6,goal+r*cos(a));
       }else if(arrived){
         const r=1+2.3*u;
         dummy.position.set(bird.position.x+r*cos(a),bird.position.y+3-5*u,bird.position.z+r*sin(a));
       }else{
         dummy.position.copy(bird.position);dummy.position.x+=((j&1)?1:-1)*(.95+.4*sin(a)+u*.6);
         dummy.position.y+=.17*cos(a)-u;dummy.position.z-=u*4.8;
       }
       dummy.rotation.set(cos(a),sin(a)*1.15,a);
       dummy.scale.setScalar((arrived?.085:j>=96?.043:.149)*sin(PI*u));
       dummy.updateMatrix();particles.setMatrixAt(j,dummy.matrix);
     }
     particles.instanceMatrix.needsUpdate=true;
   }
   R.crane48={draw,get status(){return {phase,stage,lane,v,z,target:stage<4?wind():null}}};
 }
 return {launch,paper};
};
