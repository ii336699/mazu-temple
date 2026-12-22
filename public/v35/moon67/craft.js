// Moon Hill. Use the quest layer's input lock, clock and lifecycle for all close-ups.
window.moonCraft49=function({T,R,MQ,panel,models,el,btn,night49,stop,player}){
 const {hypot,sin,cos,PI,abs,min,max}=Math,tau=2*PI,clamp=(v,a=0,b=1)=>min(b,max(a,v));
 function desk(st,cb,n=640){
  const ui=panel(st.label,st.action||st.hint,cb);if(!ui)return;
  const {box,msg,reply,finish}=ui,art=box.closest('article'),cv=el('canvas','',box);
  art.style.width='min(760px,100%)';art.classList.add('studio49');art.style.padding='12px 16px';msg.style.margin='5px auto';reply.style.cssText='margin:5px auto 0;min-height:1.4em';
  cv.width=n*2;cv.height=880;cv.style.cssText='width:min(100%,'+(n*.126)+'dvh);touch-action:none;display:block;border-radius:16px;border:1px solid #deb47066;cursor:grab';
  const c=cv.getContext('2d');c.scale(2,2);
  const row=el('div','choices',box);
  const at=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)*n/b.width,(e.clientY-b.top)*440/b.height]};
  let drag=null,won=false;
  cv.onpointerdown=e=>{if(drag!==null||won)return;e.preventDefault();cv.setPointerCapture(e.pointerId);drag=e.pointerId;ui.down?.(...at(e))};
  cv.onpointermove=e=>{if(e.pointerId===drag&&!won)ui.move?.(...at(e))};
  cv.onpointerup=e=>{if(e.pointerId===drag){drag=null;if(!won)ui.up?.(...at(e))}};
  cv.onlostpointercapture=cv.onpointercancel=e=>{if(e.pointerId===drag){drag=null;ui.cancel?.()}};
  const disk=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
  const ring=(x,y,r,stroke,w=1)=>{c.strokeStyle=stroke;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()};
  const flare=(x,y,r,col='255,217,143')=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+',.61)');g.addColorStop(.2,'rgba('+col+',.21)');g.addColorStop(1,'rgba('+col+',0)');disk(x,y,r,g)};
  const text=(v,x,y,size=16,col='#ffdfaa')=>{c.font='bold '+size+'px "Microsoft JhengHei",sans-serif';c.fillStyle=col;c.textAlign='center';c.fillText(v,x,y)};
  const bg=()=>{const g=c.createRadialGradient(n*.5,180,0,n*.5,100,n*.78);['#404475','#232645','#0c0e26'].forEach((v,i)=>g.addColorStop(i/2,v));c.fillStyle=g;c.fillRect(0,0,n,440)};
  return Object.assign(ui,{c,cv,at,row,disk,ring,flare,text,bg,win:txt=>{won=true;night49.glass(1175,.071,0);finish(txt)},say:txt=>reply.textContent=txt});
 }
 // A panoramic star field drawn once. The view moves within the atlas, star positions remain fixed.
 MQ.mini('stars',(st,cb)=>{
  const u=desk(st,cb);if(!u)return;
  const {c,disk,flare,ring,text,bg,win,row,say}=u;
  const clusters=[
   ['北斗七星',[[-87,30],[-59,16],[-32,19],[-5,6],[7,-32],[82,-36],[70,13]],'長柄末端有三顆，斗口比斗底寬。'],
   ['仙后座',[[-83,-28],[-46,29],[-7,-13],[31,32],[82,-31]],'像折了四次的紙，兩邊翹得比較高。'],
   ['天鵝座',[[-75,-41],[-37,-21],[-4,0],[35,22],[74,43],[-32,49],[25,-55]],'沿著銀河找一雙展開的翅膀。']
  ];
  const W=1740,H=1060,pad=224,sky=document.createElement('canvas');const res=innerWidth<850?1:1.5;sky.width=(W+pad*2)*res;sky.height=(H+pad*2)*res;
  const g=sky.getContext('2d');g.scale(res,res);g.translate(pad,pad);g.fillStyle='#080f2c';g.fillRect(-pad,-pad,W+2*pad,H+2*pad);
  function cloud(x,y,r,rgb,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+rgb+','+a+')');q.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
  function star(x,y,r,color='#ffeac0'){
   if(r>1.3)cloud(x,y,7*r,'154,198,255',.58);
   g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
   if(r>1.6){g.fillStyle='#f5f7ff91';g.fillRect(x-3.2*r,y-.35,r*6.4,.7);g.fillRect(x-.35,y-4*r,.7,8*r)}
  }
  const rand=Math.random,band=x=>H*.7-.245*x+63*sin(.006*x);
  // Continue the field past every reachable edge at 0.6x.
  for(let i=0;i<26000;i++){
    const x=rand()*(W+2*pad)-pad,y=rand()*(H+2*pad)-pad;
    if(x<0||x>W||y<0||y>H)star(x,y,i%32? .18+rand()**4*.78:1.1+rand()*1.4,i%32?'#c9e2ff91':'#bddafa');
  }
  for(let i=0;i<330;i++){
    const x=rand()*W;cloud(x,band(x)+(rand()-.5)*260,30+rand()*196,i%2?'54,135,203':'163,99,196',rand()*.14);
  }
  for(let i=0;i<70;i++){const x=rand()*W;cloud(x,band(x)+25*sin(x*.018),12+rand()*60,'4,8,31',.28)}
  for(let i=0;i<22500;i++){
   const x=rand()*W,y=i%2?rand()*H:band(x)+(rand()-.5)*rand()*520;
   star(x,y,.18+rand()**4*.78,['#f5f2ff64','#b8dcfaaf','#ffe6b579'][i%3]);
  }
  let round=0,zoom=1.2,X=W*.5,Y=H*.5,hold,found=false,miss=0;
  const spots=clusters.map((d,i)=>[260+565*i+(rand()-.5)*180,i===2?0:260+rand()*540]);
  spots[2][1]=band(spots[2][0]);
  for(let i=0;i<320;i++){
    const x=rand()*W,y=rand()*H;
    if(spots.every(([a,b])=>hypot(x-a,y-b)>104))star(x,y,1.1+rand()*1.4,'#bddafa');
  }
  const radius=(i,k)=>[2.8,2.1,2.32,2.76,1.94,2.42,2.6][(i+k)%7];
  for(let i=0;i<3;i++)for(let d=1;d<4;d++){
    const [x,y]=[150+rand()*(W-300),125+rand()*(H-250)];
    if(spots.some(([a,b])=>hypot(x-a,y-b)<220))continue;
    clusters[i][1].forEach(([a,b],k)=>star(x+a+16*sin(k*3+d),y+b+17*cos(k*5+d),radius(i,k),'#d1e2fa'));
  }
  // Match the ambient star sizes. Tint both the core and the diffuse light.
  function point52(x,y,r,warm){
    const q=c.createRadialGradient(x,y,0,x,y,7*r);
    const tint=warm?'205,188,201':'154,198,255';
    q.addColorStop(0,'rgba('+tint+',.58)');q.addColorStop(1,'rgba('+tint+',0)');
    disk(x,y,7*r,q);
    disk(x,y,r,warm?'#e8dfde':'#d1e2fa');
    c.fillStyle=warm?'#faf5ef91':'#f5f7ff91';
    c.fillRect(x-3.2*r,y-.35,r*6.4,.7);c.fillRect(x-.35,y-4*r,.7,8*r);
  }
  function guide(x,y,scale){
    const pts=clusters[round][1],order=round===0?[0,1,2,3,4,5,6,3]:round===1?[0,1,2,3,4]:[0,1,2,3,4,2,5,2,6];
    c.beginPath();for(const j of order){const [a,b]=pts[j];c.lineTo(x+a*scale,y+b*scale)}
    c.strokeStyle='#ebc778';c.lineWidth=1.3;c.stroke();
    pts.forEach(([a,b],i)=>{point52(x+a*scale,y+b*scale,radius(round,i),true)});
  }
  function draw(){
    X=clamp(X,100,W-100);Y=clamp(Y,100,H-100);
    bg();text('觀 星 台',110,48,19);text(clusters[round][0],110,90,24,'#fff8de');
    c.fillStyle='#10172d';c.fillRect(14,113,192,130);guide(110,178,1);
    text('第 '+(round+1)+' 幅   /   三',110,276);text('星 圖 方 位',110,306,13);
    c.fillStyle='#101932';c.fillRect(26,322,168,87);c.strokeStyle='#a6bfed';c.lineWidth=1;c.strokeRect(26,322,168,87);
    const sx=168/(W+2*pad),sy=87/(H+2*pad);
    c.fillStyle='#fee9a631';c.fillRect(26+(X+pad-190/zoom)*sx,322+(Y+pad-190/zoom)*sy,380/zoom*sx,380/zoom*sy);
    disk(26+(X+pad)*sx,322+(Y+pad)*sy,3,'#ffe293');
    c.save();c.beginPath();c.arc(422,220,192,0,tau);c.clip();c.fillStyle='#060c20';c.fillRect(220,0,420,440);
    c.drawImage(sky,422-(X+pad)*zoom,220-(Y+pad)*zoom,(W+pad*2)*zoom,(H+pad*2)*zoom);
    for(let i=0;i<spots.length;i++){
      if(found&&i===round)continue;
      const [a,b]=spots[i];
      if(hypot(a-X,b-Y)*zoom>192+118*zoom)continue;
      clusters[i][1].forEach(([dx,dy],k)=>{
        const r=radius(i,k)*zoom;
        point52(422+(a+dx-X)*zoom,220+(b+dy-Y)*zoom,i===round?max(1.95,r):r,i===round);
      });
    }
    if(found)guide(422+(spots[round][0]-X)*zoom,220+(spots[round][1]-Y)*zoom,zoom);
    c.restore();
    ring(422,220,198,'#171424',11);ring(422,220,198,'#cfab73',4);ring(422,220,191,'#fff4d8');
    c.save();c.translate(422,220);for(let i=0;i<72;i++){c.fillStyle='#e9c988aa';c.fillRect(-.65,189,1.3,i%6?-4:-12);c.rotate(tau/72)}c.restore();
    ring(422,220,18,'#f2e4b181');disk(422,220,1.4,'#ffdd95');
    text(zoom.toFixed(1)+' ×',422,395,14);
  }
  const clue=()=>{zoom=1;X=[570,870,1110][round];Y=H/2;u.msg.textContent='對照星圖，找出暖白色的星群。'+clusters[round][2];say('');draw()};
  u.down=(x,y)=>{if(!found)hold=[x,y,X,Y]};
  u.move=(x,y)=>{if(!hold||found)return;X=hold[2]+(hold[0]-x)/zoom;Y=hold[3]+(hold[1]-y)/zoom;draw()};
  u.up=u.cancel=()=>hold=null;
  btn(row,'拉遠',()=>{if(!found){zoom=max(.6,zoom-.3);draw()}});
  btn(row,'觀測',()=>{
    if(found)return;
    const [a,b]=spots[round],dist=hypot(a-X,b-Y)*zoom;
    if(dist>max(48,zoom*60)){
      miss++;say(dist<72?'再把星群往鏡頭中心移一點。':miss>=3?'試著拉遠，再比對星星之間的距離。':'星點沒有對上，再比對一下亮星的位置。');return;
    }
    found=true;hold=null;draw();night49.glass(880,.09,.12);
    if(round===2)return win('三幅星圖都補好了。回風鈴林找呼嚕。');
    say('找到了！'+clusters[round][0]+'。');
    u.later(()=>{round++;found=false;miss=0;clue()},1300);
  },'hot');
  btn(row,'放大',()=>{if(!found){zoom=min(1.8,zoom+.3);draw()}});
  clue();u.cleanup=()=>{sky.width=sky.height=1};
 });


 // Project the original character into the plane of the puzzle, without a second render pass.
 function silhouette(){
  const o=models.Mochi.clone(true),v=new T.Vector3(),m=document.createElement('canvas');m.width=m.height=540;
  o.position.set(0,0,0);o.rotation.set(0,0,0);o.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(o),mid=b.getCenter(new T.Vector3()),dim=b.getSize(new T.Vector3());
  const scale=526/max(dim.x,dim.y),g=m.getContext('2d');g.beginPath();
  o.traverse(a=>{
   const pos=a.geometry?.attributes.position;if(!a.isMesh||!pos)return;
   const idx=a.geometry.index,P=[];
   for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(a.matrixWorld).sub(mid);
    P.push([270+v.x*scale,270-v.y*scale]);
   }
   for(let i=0;i<(idx?idx.count:pos.count);i+=3){
    const [x,y]=P[idx?idx.getX(i):i],[l,r]=P[idx?idx.getX(i+1):i+1],[h,k]=P[idx?idx.getX(i+2):i+2];
    if((l-x)*(k-y)>(h-x)*(r-y)){g.moveTo(x,y);g.lineTo(l,r);g.lineTo(h,k);g.closePath()}
   }
  });
  const ink=g.createLinearGradient(0,0,0,540);ink.addColorStop(0,'#251a4d');ink.addColorStop(.56,'#100d29');ink.addColorStop(1,'#382351');g.fillStyle=ink;g.fill();
  g.globalCompositeOperation='source-atop';
  for(let i=0;i<101;i++){g.fillStyle=i%4?'#e4ccff55':'#dda5fc99';g.beginPath();g.arc((i*137)%540,(i*i*113)%540,i%5*.61+.6,0,tau);g.fill()}
  return m;
 }
 // Cast the restored outline on the stone. Reuse it across the puzzle and the map.
 let outline49;
 MQ.outline49=()=>outline49??=silhouette();
 MQ.mini('shadow',(st,cb)=>{
  const u=desk(st,cb);if(!u)return;
  const {c,disk,ring,text,bg,flare,say,win}=u,m=MQ.outline49(),pieces=[];
  u.msg.textContent='輕點碎片轉向，拖回中央。每一條缺口都能和旁邊那片扣上。';
  // Each cut is shared by its two neighbours, including the locking tabs.
  const V=Array.from({length:16},(_,i)=>[i%4*90+(i%4===0||i%4===3?0:Math.random()*19-9),Math.floor(i/4)*90+(i<4||i>=12?0:Math.random()*19-9)]);
  const cuts=new Map();
  function edge(i,j){
   if(i>j)return edge(j,i).slice().reverse();
   const key=i*16+j;
   if(!cuts.has(key)){
    const [x,y]=V[i],dx=V[j][0]-x,dy=V[j][1]-y,sg=Math.random()<.5?-1:1;
    const tip=.44+Math.random()*.12,depth=.16+Math.random()*.065;
    cuts.set(key,[[0,0],[.18,.018],[tip-.076,.012],[tip-.065,.05],[tip-.115,depth*.54],[tip-.1,depth*.82],[tip-.06,depth],[tip+.06,depth],[tip+.11,depth*.82],[tip+.117,depth*.51],[tip+.063,.046],[tip+.072,.014],[.86,-.015],[1,0]].map(([a,b])=>[x+a*dx-b*sg*dy,y+a*dy+b*sg*dx]));
   }
   return cuts.get(key);
  }
  const spots=[[72,90],[112,211],[72,345],[197,370],[320,370],[443,370],[568,345],[528,211],[568,90]];
  for(let i=0;i<9;i++){
   const r=Math.floor(i/3),l=i%3,id=r*4+l,tx=l*90+45,ty=r*90+45;
   const a=document.createElement('canvas');a.width=a.height=328;
   const g=a.getContext('2d',{willReadFrequently:true}),p=spots.splice(Math.floor(Math.random()*spots.length),1)[0];
   const outline=[...edge(id,id+1),...edge(id+1,id+5),...edge(id+5,id+4),...edge(id+4,id)];
   g.scale(2,2);g.translate(82-tx,82-ty);g.beginPath();for(const [x,y] of outline)g.lineTo(x,y);g.closePath();
   g.save();g.clip();g.drawImage(m,0,0,270,270);g.restore();
   g.globalCompositeOperation='source-atop';g.strokeStyle='#b296df';g.lineWidth=2.1;g.stroke();
   const pix=g.getImageData(0,0,328,328).data;
   let cx=0,cy=0,n=0;
   for(let j=0;j<pix.length;j+=4)if(pix[j+3]>110){cx+=j/4%328;cy+=Math.floor(j/1312);n++}
   cx=cx/(2*n)-82;cy=cy/(2*n)-82;
   pieces.push({a,pix,cx,cy,x:p[0],y:p[1],tx:185+tx+cx,ty:54+ty+cy,turn:Math.floor(Math.random()*4)});
  }
  let grab,count=0;
  function draw(){
   bg();flare(320,190,260,'161,131,224');ring(320,188,148,'#ceb38955');ring(320,188,154,'#ceb38933');
   c.save();c.globalAlpha=.21;c.drawImage(m,185,54,270,270);c.restore();
   for(const p of pieces){
    c.save();c.translate(p.x,p.y);c.rotate(p.turn*PI/2);
    if(!p.lock){c.shadowColor=grab?.p===p?'#ffe6ad':'#c8b8ff';c.shadowBlur=grab?.p===p?22:7}
    c.drawImage(p.a,-82-p.cx,-82-p.cy,164,164);c.restore();
   }
   text('影之岩　·　'+count+' / 9',320,25);
  }
  u.down=(x,y)=>{
   for(let i=pieces.length-1;i>=0;i--){
    const p=pieces[i];if(p.lock)continue;
    const a=p.turn*PI/2,dx=x-p.x,dy=y-p.y,U=82+p.cx+dx*cos(a)+dy*sin(a),V=82+p.cy-dx*sin(a)+dy*cos(a);
    if(U<0||U>=164||V<0||V>=164||(!p.pix[4*(Math.floor(V*2)*328+Math.floor(U*2))+3]&&hypot(dx,dy)>14))continue;
    pieces.push(...pieces.splice(i,1));grab={p,x,y,dx,dy,moved:false};draw();break;
   }
  };
  u.move=(x,y)=>{if(!grab)return;const {p,dx,dy}=grab;if(hypot(x-grab.x,y-grab.y)>5)grab.moved=true;
   p.x=clamp(x-dx,34,606);p.y=clamp(y-dy,40,398);draw()};
  u.cancel=()=>{grab=null;draw()};
  u.up=()=>{
   if(!grab)return;const {p,moved}=grab;grab=null;
   if(!moved)p.turn=(p.turn+1)%4;
   if(hypot(p.x-p.tx,p.y-p.ty)<19){
    if(p.turn===0){p.lock=true;p.x=p.tx;p.y=p.ty;pieces.unshift(...pieces.splice(pieces.indexOf(p),1));count++;night49.glass(620+52*count,.044,.04);say('扣上了。還差 '+(9-count)+' 片。')}
    else say('位置很近。輕點這片，換個方向試試。');
   }
   draw();if(count===9)win('小影蹦了一下，腳邊的影子也跟著跳了起來。');
  };
  draw();
 });
 MQ.mini('riddle49',(st,cb)=>{
  const u=panel('第七片 · 焦掉的月見餅','熊熊大人「我正想把那塊黑的挑掉，它就鑽到餅下面去了。快幫我找找！」',cb);if(!u)return;
  const {box,reply,finish}=u;
  el('p','',box,'爪印從紅豆餅旁邊出發，往右跑了兩盤。那塊餅的左右兩邊，都有芝麻。');
  const row=el('div','choices',box);let found=false;
  ['紅豆','芝麻','桂花','芝麻','艾草'].forEach((v,i)=>btn(row,v,()=>{
   if(found)return;
   if(i===2){found=true;night49.glass(940,.07,.03);finish('桂花餅下的影子寫著「祭台 · 桌底」。')}
   else reply.textContent=i%2?'芝麻黏在兩邊，餅上倒是乾乾淨淨。':'餅還熱著，底下沒有黑影。';
  }));
 });


 // One orthographic close-up, using the game's renderer. Shared GLB buffers stay with the map.
 function workbench(st,cb,tip){
  if(window.moonBusy29||R.craft49)return;
  stop();player.path=[];player.target.copy(player.pos);window.moonBusy29=true;
  const root=el('section','',document.body);root.id='stage49';root.setAttribute('role','dialog');
  root.innerHTML=`<style>
  body.craft49>*:not(#c):not(#stage49):not(script):not(style){visibility:hidden!important}
  #stage49{position:fixed;inset:0;touch-action:none;user-select:none;-webkit-user-select:none;z-index:2147483100;text-align:center;color:#ffe8bd;font:600 clamp(14px,2.55vmin,21px)/1.55 "Microsoft JhengHei",sans-serif;text-shadow:0 2px 6px #170a24;background:radial-gradient(ellipse at center,transparent 49%,#0a082c77 94%);overflow:hidden}
  #stage49 h2{margin:max(env(safe-area-inset-top),2vh) auto 0;font-size:1.35em;color:#ffdfa2;letter-spacing:.18em}
  #stage49 p{margin:.25em auto;width:88%;font-weight:500}
  #stage49 output{display:block;position:absolute;bottom:max(3vh,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:max-content;max-width:90vw;background:#24172be8;border:1px solid #ac8857;border-radius:30px;padding:.42em 1.45em}
  #stage49 button{position:absolute;right:3%;top:max(env(safe-area-inset-top),3%);background:#231529ee;color:inherit;border:1px solid #c79d68;font:inherit;border-radius:30px;width:44px;height:44px;cursor:pointer}
  #stage49 small{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;pointer-events:none;color:#fff4de;padding:1px 7px;border-radius:13px;background:#261936d6}
  </style>`;
  document.body.classList.add('craft49');
  const title=el('h2','',root,st.label),msg=el('p','',root,tip),out=el('output','',root),s=new T.Scene(),cam=new T.OrthographicCamera(-5,5,4,-4,.1,80);
  cam.position.z=18;s.background=new T.Color(0x232041);
  const bin=new Set(),own=a=>{bin.add(a);return a};
  function mesh(g,mat,parent=s){
   const a=new T.Mesh(own(g),own(mat));parent.add(a);return a;
  }
  const clay=(col,roughness=.65)=>new T.MeshStandardMaterial({color:col,roughness});
  const flat=(col,opacity=1)=>new T.MeshBasicMaterial({color:col,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
  function prop(name,size,wide=false){
   const item=models[name].clone(true),group=new T.Group();
   item.visible=true;item.rotation.set(0,0,0);item.position.set(0,0,0);item.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(item),dim=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3());
   group.add(item);item.position.sub(mid);group.scale.setScalar(size/(wide?dim.x:dim.y));s.add(group);
   group.traverse(o=>{if(o.isMesh){o.receiveShadow=o.castShadow=false}});
   return group;
  }
  const key=new T.DirectionalLight(0xffe1bb,.71);key.position.set(-3,6,5);
  const rim=new T.DirectionalLight(0xbca6fa,.42);rim.position.set(3,2,-3);
  s.add(key,rim,new T.HemisphereLight(0xfff5ee,0xc39bb3,.56));
  const grd=mesh(new T.PlaneGeometry(42,35),new T.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float r=length(v*vec2(.125,.17));vec3 col=mix(vec3(.29,.256,.411),vec3(.056,.05,.135),smoothstep(0.,1.4,r));float grain=fract(sin(dot(floor(v*145.),vec2(127.1,311.7)))*43758.5);gl_FragColor=vec4(col+grain*.014,1.);}'}));grd.position.z=-9;
  const xyz=[];
  for(let i=0;i<126;i++){const x=Math.random()*20-10,y=Math.random()*12-6;xyz.push(x,y,-6)}
  const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  const dots=new T.Points(g,own(new T.PointsMaterial({size:2.1,color:0xffce95,transparent:true,opacity:.5})));s.add(dots);
  function halo(parent=s,sz=2){
   const glow=mesh(new T.PlaneGeometry(sz,sz),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float f=clamp(1.-2.*length(v-.5),0.,1.);gl_FragColor=vec4(1.,.71,.32,f*f*.85);}'}),parent);
   return glow;
  }
  let h=8,w=12,drag=null,finish=false,closed=false;
  function label(x,y,v){const o=el('small','',root,v);labels.push({o,x,y});return o}
  const labels=[],u={s,cam,msg,out,root,prop,mesh,flat,clay,label,halo,
   say:v=>{if(out.textContent!==v)out.textContent=v},
   win:v=>{if(finish)return;finish=true;u.say(v);night49.glass(1180,.072,.02);setTimeout(()=>close(true),1450)}};
  function close(ok){
   if(closed)return;closed=true;R.craft49=null;window.removeEventListener('keydown',keyClose,true);
   for(const a of bin)a.dispose();root.remove();document.body.classList.remove('craft49');window.moonBusy29=false;stop();cb(!!ok);
  }
  const keyClose=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();close(finish)}};
  window.addEventListener('keydown',keyClose,true);btn(root,'×',()=>close(finish)).setAttribute('aria-label','離開');
  const xy=e=>[(e.clientX/innerWidth-.5)*w,(.5-e.clientY/innerHeight)*h];
  root.onpointerdown=e=>{if(finish||drag!==null||e.target.closest('button'))return;e.preventDefault();drag=e.pointerId;root.setPointerCapture(drag);u.down?.(...xy(e))};
  root.onpointermove=e=>{if(e.pointerId===drag&&!finish)u.move?.(...xy(e))};
  root.onpointerup=e=>{if(e.pointerId===drag){drag=null;if(!finish)u.up?.(...xy(e))}};
  root.onpointercancel=root.onlostpointercapture=e=>{if(e.pointerId===drag){drag=null;u.cancel?.()}};
  R.craft49={cancel59:()=>close(false),draw(now,dt,render){
   if(!root.isConnected||R.k!=='moon'){close(false);return}
   const aspect=innerWidth/innerHeight;
   w=max(9,8.3*aspect);h=w/aspect;
   cam.left=-w/2;cam.right=w/2;cam.bottom=-h/2;cam.top=h/2;cam.updateProjectionMatrix();
   for(const {x,y,o} of labels){o.style.left=(50+100*x/w)+'%';o.style.top=(50-100*y/h)+'%'}
   const t=now*.001;dots.position.y=.34*sin(t*.53);dots.position.x=.17*cos(t*.77);
   if(!finish)u.frame?.(t,dt);render(s,cam);
  }};
  return u;
 }
 MQ.mini('dango49',(st,cb)=>{
  const u=workbench(st,cb,'按著麵團來回揉，讓表面慢慢變得光滑。');if(!u)return;
  const {s,mesh,clay,flat,say,halo}=u;
  const base=new T.Group();s.add(base);base.position.y=-2.20;base.rotation.x=.168;
  for(const [r,h,y,col] of [[2.65,.28,0,0x400813],[2.68,.055,.138,0xffbd69],[2.54,.038,.166,0x1f0410],[1.88,.17,-.2,0x8c3228]]){
   const a=mesh(new T.CylinderGeometry(r,r-.04,h,72),clay(col,.34),base);a.position.y=y;
  }
  const dough=mesh(new T.SphereGeometry(1,48,32),clay(0xffeed4)),p=dough.geometry.attributes.position;
  const verts=p.array.slice();dough.position.y=-.5;
  const contact=mesh(new T.CircleGeometry(1,48),flat(0x130429,.5));contact.scale.set(1.56,.26,1);contact.position.set(0,-2.05,2.45);contact.material.depthTest=false;

  const bar=mesh(new T.PlaneGeometry(4.6,.075),flat(0xffdea6,.26));bar.position.set(0,-2.78,2);
  const fill=mesh(new T.PlaneGeometry(4.6,.075),flat(0xffce7e));fill.position.copy(bar.position);fill.position.z=2.1;
  const ballColor=[0xffeed9,0xffe2d0,0xf0ebd1,0xffe9e0,0xfff1dc,0xffc8cb];
  const targets=[[-1.86,-.93],[0,-.93],[1.86,-.93],[-.93,.67],[.93,.67],[0,2.27]].map(([x,y])=>[x*.81,(y-.72)*.81]);
  const ghost=mesh(new T.TorusGeometry(.75,.025,8,60),flat(0xffe4a0,.88));
  ghost.visible=false;let phase=0,knead=0,last,press=0,cross=0,side=0,ball,i=0,vy=0,time=0,release=0;
  const doughGeo=new T.SphereGeometry(.75,36,24);
  const spot=halo(s,3.8);spot.visible=false;
  function start(){
   phase=1;time=0;const [x,y]=targets[i];ghost.visible=spot.visible=true;
   ghost.position.set(x,y,2.69);spot.position.set(x,y,-2);
   if(!ball)ball=mesh(doughGeo,clay(ballColor[i],.47));
   ball.position.set(-3.05,1.91,2);ball.scale.setScalar(.82);vy=0;
   say('對準金圈點一下　·　'+(i+1)+' / 6');
  }
  function touch(x,y){
   if(phase||!last)return;
   if(hypot(x/2,y/1.66)>1.12){last=null;return}
   const dist=min(.42,hypot(last[0]-x,last[1]-y));last=[x,y];
   if(dist>.017){
    knead+=dist;press=min(1,press+dist*2);dough.rotation.y+=.4*dist;
    if(abs(x)>.56&&Math.sign(x)!==side){side=Math.sign(x);cross++;night49.glass(287+cross*13,.024,.02)}
   }
  }
  u.down=(x,y)=>{
   if(!phase){if(hypot(x/2,y/1.65)<1.08)last=[x,y];return}
   if(phase===1){phase=2;vy=0;release=ball.position.x}
  };
  u.move=touch;u.cancel=u.up=()=>last=null;
  u.frame=(t,dt)=>{
   if(!phase){
    const f=min(1,knead/22,cross/7);press*=Math.exp(-7*dt);
    for(let j=0;j<p.count;j++){
     const x=verts[j*3],y=verts[j*3+1],z=verts[j*3+2];
     const r=1+(.078*sin(x*7+y*3)*cos(z*7-y*6)+.036*sin(z*12+x*5))*(1-f);
     p.setXYZ(j,x*r*(1.84+press*.16-f*.23),y*r*(1.45-press*.23+f*.11),z*r*1.55);
    }
    p.needsUpdate=true;dough.geometry.computeVertexNormals();dough.position.y=-.57-press*.22+f*.09;
    fill.scale.x=f;fill.position.x=(f-1)*2.3;
    say('左右推揉　·　'+Math.floor(f*100)+' %');
    if(f===1){
     contact.visible=dough.visible=bar.visible=fill.visible=false;last=null;
     u.msg.textContent='糰子會左右移動。對準下方的金圈，點一下讓它落下。';start();
    }
    return;
   }
   const [tx,ty]=targets[i];ghost.material.opacity=.64+.3*sin(5*t);
   if(phase===1){time+=dt;ball.position.x=-3.05*cos(time*(1.45+i*.19));ball.position.y=2.03+.07*sin(t*4);return}
   vy-=dt*17;ball.position.y+=vy*dt;ball.scale.setScalar(min(1,ball.scale.x+dt*1.1));
   if(phase===2&&ball.position.y<=ty){
    if(abs(release-tx)<.51-i*.024){
     ball.position.set(tx,ty,1.26);ball.scale.setScalar(1);ball=null;night49.glass(530+66*i,.066,.035);
     if(++i<6)start();
     else{ghost.visible=spot.visible=false;u.msg.textContent="";u.win(st.kitchen?'月見糰子完成了，趁熱盛盤吧！':'六顆都疊穩了。到草坡剪三枝芒草吧。')}
    }else{phase=3;say(release<tx?'偏左了，這顆再來一次。':'偏右了，這顆再來一次。')}
   }else if(phase===3){ball.position.x+=dt*(release<tx?-3:3);if(ball.position.y< -5)start()}
  };
 });


 function altarBase(u){
  const table=u.prop('Altar',6.6,true);table.rotation.x=.18;
  const box=new T.Box3().setFromObject(table),top=.74;
  table.position.y=top-box.max.y+.22;return top;
 }
 MQ.mini('altar',(st,cb)=>{
  const u=workbench(st,cb,'把下排的供品拖到桌上。芒草在左，燈在右，中間留給糰子。');if(!u)return;
  const y=altarBase(u),things=[];
  for(const [name,v,h,i,to] of [['Dango','月見糰子',1.34,-1,0],['FestivalLight','紅燈籠',1.55,0,1],['Susuki','芒草',1.96,1,-1]]){
   const obj=u.prop(name,h),x=2.72*i,tx=2.12*to,ty=y+h*.5;
   const spot=u.mesh(new T.TorusGeometry(.64,.026,8,56),u.flat(0xffcf72,.88));
   spot.position.set(tx,y+.04,1.2);spot.scale.y=.31;
   const glow=u.halo(u.s,2.55);glow.position.set(tx,y+.32,1);
   obj.position.set(x,-1.78,3);things.push({obj,x,tx,ty,spot,glow,v,tag:u.label(x,-2.88,v)});
  }
  let grab,count=0;u.say('把三樣供品一一擺好　·　0 / 3');
  u.down=(x,y)=>{grab=things.find(a=>!a.lock&&hypot(x-a.x,y+1.78)<1.44);u.move(x,y)};
  u.move=(x,y)=>{if(grab)grab.obj.position.set(x,y,4)};
  u.cancel=()=>{if(grab)grab.obj.position.set(grab.x,-1.78,3);grab=null};
  u.up=(x,p)=>{
   if(!grab)return;
   const a=grab;
   if(abs(x-a.tx)>.98||p<y-.62||p>a.ty+.93){u.say('對準桌上的金色記號。');u.cancel();return}
   grab=null;a.lock=true;a.obj.position.set(a.tx,a.ty,.4);a.tag.hidden=true;a.spot.visible=false;
   night49.glass(780+count*110,.08,.02);count++;u.say(a.v+'擺好了　·　'+count+' / 3');
   if(count===3)u.win('祭台亮了。回去和貓三妹分一顆糰子吧。');
  };
  u.frame=t=>{for(const a of things){
   a.glow.scale.setScalar(a.lock?.32:.86+.14*sin(3*t+a.tx));
   if(!a.lock&&a!==grab)a.obj.rotation.y=.23*sin(t*1.6+a.x);
   else a.obj.rotation.y=0;
  }};
 });
 MQ.mini('lift49',(st,cb)=>{
  const u=workbench(st,cb,'按著畫面移動提燈，跟著桌下的碎片，把它照亮。');if(!u)return;
  altarBase(u);
  const ray=u.halo(u.s,3.05),lantern=u.prop('FireflyLamp',.9),shard=u.prop('Shard2',.76);
  const glow=u.halo(u.s,1.35);let lit=0,pressed=false;
  function aim(x,y){ray.position.set(x,y,2);lantern.position.set(x+.51,y+.72,4)}
  aim(-2.2,.15);u.down=(x,y)=>{pressed=true;aim(x,y)};u.move=aim;u.cancel=u.up=()=>pressed=false;
  u.frame=(t,dt)=>{
   const x=2.58*sin(t*1.6)+.27*sin(t*4.6),y=-1.56+.58*sin(t*3.2+.83);
   shard.position.set(x,y,3);shard.rotation.y=.7*sin(t*4);
   const hit=pressed&&hypot(ray.position.x-x,ray.position.y-y)<.87;
   glow.position.set(x,y,2.7);glow.scale.setScalar(hit?1.65:.42);
   lit=clamp(lit+(hit?dt:-.13*dt),0,3);
   u.say('燈光照住黑影　·　'+Math.floor(lit/3*100)+' %');
   if(lit>=3)u.win('第八片上有朵櫻花，往老櫻樹去！');
  };
 });
 MQ.mini('last49',(st,cb)=>{
  const u=workbench(st,cb,'枝頭的碎片要滑走了！左右拖動手心的光，接住黑影三次。');if(!u)return;
  const pool=u.halo(u.s,2.5),lamp=u.prop('FireflyLamp',.73),bit=u.prop('Shard3',.86);
  const catchY=-1.86;let x=0,caught=0,time=0,seed=0;
  function reset(){time=0;seed=Math.random()*tau}
  reset();u.move=u.down=p=>{x=clamp(p,-3.54,3.54)};
  const petals=[],shape=new T.Shape();shape.moveTo(0,-.16);shape.bezierCurveTo(-.09,-.07,-.13,.18,0,.09);shape.bezierCurveTo(.13,.18,.09,-.07,0,-.16);
  const geo=new T.ShapeGeometry(shape,6);
  for(let i=0;i<48;i++){
   const a=u.mesh(geo,u.flat(i%2?0xffd7dc:0xff91be,.88));a.scale.setScalar(.56+Math.random()*.94);
   a.position.set(Math.random()*11-5.5,Math.random()*8-4,-Math.random()*3);petals.push(a);
  }
  u.frame=(t,dt)=>{
   time+=dt;pool.position.set(x,catchY,0);lamp.position.set(x,catchY-.48,1);
   petals.forEach((a,i)=>{a.rotation.set(i+sin(i+t*2),t+i,t*1.3+i);a.position.x+=dt*.43*sin(i+t);a.position.y-=dt*(.61+i%7*.12);if(a.position.y< -4.2)a.position.y=4});
   const f=time/(3-caught*.46),bx=2.49*sin(seed+f*3.65)+.76*cos(f*8),by=2.52-f*4.38;
   bit.position.set(bx,by,1);bit.rotation.set(0,.62*sin(5*t),.64*sin(t*4));
   u.say('接住黑影　·　'+caught+' / 3');
   if(f>=1&&f<1.18&&abs(bx-x)<.87){
    night49.glass(820+caught*80,.07,.05);if(++caught===3)u.win('九片找齊！回影之岩找小影。');reset();
   }else if(f>=1.45)reset();
  };
 });
};
