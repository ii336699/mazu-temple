/* 雲湖「地圖完成」（主委 1/2「整個地圖完成後 要跟丘陵一樣有個地圖完成特效」）：照望月丘陵那一幅（v35/moon67/chapter.js 的 celebrate50）的做法，
   花樣換成雲湖的：祥雲、蓮花、水波和水墨的青。host.js 在全部任務做完、畫面空下來的時候叫一次。
   show({T,sc,x,z,y,note,alive}) 回傳 Promise，播完（約 5.6 秒）才結束；alive() 變成 false 就馬上收掉。 */
const el=(tag,css,into)=>{const d=document.createElement(tag);d.style.cssText=css;into.append(d);return d};
export function show({T,sc,x,z,y,note='',alive=()=>true}){return new Promise(done=>{
 document.getElementById('lakeFinish')?.remove();
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches,small=innerWidth<700;
 const fx=el('div','position:fixed;inset:0;z-index:200003;overflow:hidden;pointer-events:none;contain:strict',document.body);
 fx.id='lakeFinish';fx.setAttribute('role','status');
 const title=el('div','position:absolute;top:38%;left:50%;width:min(96vw,820px,128vh);transform:translate(-50%,-50%);text-align:center;color:#f3fbef;filter:drop-shadow(0 3px 6px #10333c)',fx);
 const art=el('div','',title);
 /* 一朵捲雲；翅膀是三朵捲雲接長長的雲尾 */
 const curl='M0 0 C-4 -22 -38 -24 -41 -1 C-43 17 -17 21 -14 6 C-12 -4 -26 -6 -27 2';
 const wing=`<path d="M150 131 Q236 121 318 127 Q404 133 470 112 M176 149 Q262 143 330 151 Q392 158 440 148 M168 190 Q250 201 322 189 Q372 181 424 192"/>
  <path transform="translate(302 126) scale(1.32)" d="${curl}"/><path transform="translate(386 131) scale(.98)" d="${curl}"/><path transform="translate(356 190) scale(-.86 .86)" d="${curl}"/><path transform="translate(262 196) scale(.7)" d="${curl}"/>
  <path d="M232 96 Q300 79 352 86 Q392 91 428 79"/><path transform="translate(330 85) scale(.66)" d="${curl}"/>
  <use href="#lotusYh" transform="translate(212 118) scale(.52) rotate(8)"/><use href="#starYh" transform="translate(447 84)"/><use href="#starYh" transform="translate(196 78) scale(.6)"/><use href="#starYh" transform="translate(404 172) scale(.5)"/>`;
 const petal=(a,s,f)=>`<path fill="url(#${f})" transform="rotate(${a}) scale(${s})" d="M0 0 C-17 -13 -15 -38 0 -55 C15 -38 17 -13 0 0"/>`;
 art.innerHTML=`<svg viewBox="${innerWidth<innerHeight?"-395 0 790 326":"-500 0 1000 326"}" width="100%" style="display:block;overflow:visible">
  <defs>
   <linearGradient id="goldYh" x2="0" y2="1"><stop stop-color="#fff8d2"/><stop offset=".36" stop-color="#fffffa"/><stop offset=".66" stop-color="#d9f0d6"/><stop offset=".9" stop-color="#e3b866"/><stop offset="1" stop-color="#fff1b8"/></linearGradient>
   <radialGradient id="mistYh"><stop stop-color="#0f3a45" stop-opacity=".9"/><stop offset=".45" stop-color="#154a54" stop-opacity=".66"/><stop offset=".75" stop-color="#1b5a62" stop-opacity=".22"/><stop offset="1" stop-color="#1b5a62" stop-opacity="0"/></radialGradient>
   <linearGradient id="petYh" x2="0" y2="1"><stop stop-color="#ff9fb6"/><stop offset=".45" stop-color="#ffe3e6"/><stop offset="1" stop-color="#fffdf2"/></linearGradient>
   <linearGradient id="petBackYh" x2="0" y2="1"><stop stop-color="#f287a4"/><stop offset="1" stop-color="#ffdfe2"/></linearGradient>
   <path id="starYh" fill="#f4ffe6" stroke="none" d="M0 -21 Q2 -2 14 0 Q2 2 0 21 Q-2 2 -14 0 Q-2 -2 0 -21"/>
   <g id="lotusYh" stroke="#fff6dd" stroke-width="1">${[-78,78,-52,52].map(a=>petal(a,.92,'petBackYh')).join('')}${[-27,27,0].map(a=>petal(a,1.02,'petYh')).join('')}<ellipse cy="-5" rx="10" ry="5" fill="#ffd978" stroke="none"/></g>
  </defs>
  <ellipse cy="151" rx="452" ry="174" fill="url(#mistYh)"/>
  <g fill="none" stroke="url(#goldYh)" stroke-width="2.3" stroke-linecap="round">${wing}<g transform="scale(-1 1)">${wing}</g></g>
  <use href="#lotusYh" transform="translate(0 78) scale(.98)"/>
  <g fill="none" stroke="#dff3dc" stroke-width="1.7" stroke-linecap="round" opacity=".9"><path d="M-62 86 Q0 101 62 86 M-92 78 Q-80 84 -71 86 M92 78 Q80 84 71 86 M-42 97 Q0 106 42 97"/><path d="M-168 206 L-40 206 M168 206 L40 206"/></g>
  <use href="#starYh" transform="translate(0 206) scale(.62)"/>
  <text x="6" y="178" font-family="DFKai-SB,KaiTi,serif" font-weight="900" font-size="89" letter-spacing="12" text-anchor="middle" fill="url(#goldYh)" stroke="#123f49" stroke-width="6" paint-order="stroke">地圖完成</text>
  <text y="262" text-anchor="middle" font-weight="700" fill="#f5fbec" stroke="#123f49" stroke-width="5" paint-order="stroke" font-size="31">雲湖　✦　如影隨行</text>
 </svg>`;
 if(note){const n=el('div','margin:-5% auto 0;max-width:96%;font:bold clamp(13px,1.9vw,18px) system-ui;color:#f5fbec;text-shadow:0 2px 3px #0d2f37,0 0 5px #0d2f37',title);n.textContent=note}
 const rise=(node,frames,duration,delay=0)=>node.animate(frames,{duration,delay,fill:'both',easing:'ease-out'});
 rise(title,[{opacity:0},{opacity:1,offset:.24},{opacity:1,offset:.86},{opacity:0}],5400);
 let puffs=null,dots=null,raf=0;
 if(!still){
  rise(art,[{transform:'scale(.64)',filter:'brightness(2.4)'},{transform:'scale(1.055)',offset:.46,filter:'brightness(1.5)'},{transform:'scale(1)',filter:'brightness(1)'}],1520);
  const shine=el('div','position:absolute;top:39%;left:0;right:0;height:7px;background:radial-gradient(ellipse,#fff,#c9f4e4aa 31%,transparent 70%);box-shadow:0 0 30px #a6e9dd66',fx);
  rise(shine,[{opacity:0,transform:'scaleX(0)'},{opacity:1,offset:.35},{opacity:0,transform:'scaleX(1.3)'}],1280);
  /* 墨色的霧從兩邊散開 */
  for(const s of [-1,1]){const m=el('div','position:absolute;top:8%;'+(s<0?'left':'right')+':-18%;width:74%;height:62%;background:radial-gradient(ellipse,#f4fbf7cc,#cfe6e388 38%,transparent 68%)',fx);
   rise(m,[{opacity:0,transform:'translateX('+(-s*26)+'%) scale(.8)'},{opacity:.85,offset:.3},{opacity:0,transform:'translateX('+(s*46)+'%) scale(1.25)'}],3300)}
  for(let i=0;i<(small?58:108);i++){
   const a=i*2.4,r=23+Math.random()*44,X=r*Math.cos(a),Y=.72*r*Math.sin(a),s=(i%4?4:13)+Math.random()*7;
   const star=el('i','position:absolute;left:50%;top:39%;background:'+(i%3?'#eaffe9':'#ffe9a6')+';width:'+s+'px;height:'+s+'px;clip-path:polygon(50% 0,59% 40%,93% 50%,59% 59%,50% 100%,41% 59%,7% 50%,41% 40%)',fx);
   rise(star,[{opacity:0,transform:'scale(0)'},{opacity:1,offset:.25},{transform:'translate('+X+'vw,'+Y+'vh) scale(1)',opacity:1,offset:.55},{transform:'translate('+X*1.15+'vw,'+(Y*1.2-10)+'vh) scale(0)',opacity:0}],2100+Math.random()*1700,Math.random()*1600);
  }
  /* 場景裡：腳邊升起一圈小雲，中間夾著荷花瓣。兩個 draw call */
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([0,-.65,0,-.43,0,.13,-.27,.48,.22,0,.34,.08,.27,.48,.22,.43,0,.13,0,0,-.07],3));
  geo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);
  dots=new T.InstancedMesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,fog:false}),small?80:150);
  puffs=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial({color:0xf6fbf4,transparent:true,opacity:.5,depthWrite:false,fog:false}),small?26:44);
  const temp=new T.Object3D(),tint=[0xffadc1,0xffe2e8,0xfffdf0,0xcdeedd].map(v=>new T.Color(v).convertSRGBToLinear());
  for(let i=0;i<dots.count;i++)dots.setColorAt(i,tint[i%4]);
  for(const m of [dots,puffs]){m.frustumCulled=false;m.position.set(x,y+.15,z);m.instanceMatrix.setUsage(T.DynamicDrawUsage);sc.add(m)}
  const start=performance.now();
  const drift=now=>{
   const t=(now-start)/1000;
   if(!dots)return;if(!alive())return clean();
   for(let i=0;i<dots.count;i++){
    const u=Math.max(0,t-(i%23)*.058),a=i*2.4+u*.86,h=2.1+1.95*Math.sin(i*21.1)**2,r=(.85+i%11*.19)*(1-Math.exp(-u*1.35));
    temp.position.set(r*Math.cos(a)+.28*Math.sin(i+u*2),h*(1-Math.exp(-u*2))-.225*u*u,r*Math.sin(a));
    temp.rotation.set(a+u*1.3,i+u*2.6,a*.6);temp.scale.setScalar(Math.min(1,u*4)*(.045+i%7*.014));temp.updateMatrix();dots.setMatrixAt(i,temp.matrix)}
   for(let i=0;i<puffs.count;i++){
    const u=Math.max(0,t-(i%9)*.13),a=i*2.4-u*.34,r=(.9+(i%7)*.2)*(1-Math.exp(-u*1.6)),s=(.12+(i%5)*.045)*Math.min(1,u*1.7);
    temp.position.set(r*Math.cos(a),.05+u*(.1+(i%4)*.07),r*Math.sin(a));temp.rotation.set(0,a,0);temp.scale.set(s*1.5,s*.72,s);temp.updateMatrix();puffs.setMatrixAt(i,temp.matrix)}
   const k=Math.max(0,Math.min(1,5.5-t));dots.material.opacity=k;puffs.material.opacity=.5*Math.min(1,t*2)*Math.min(1,k*.7);
   dots.instanceMatrix.needsUpdate=puffs.instanceMatrix.needsUpdate=true;raf=requestAnimationFrame(drift)};
  raf=requestAnimationFrame(drift);
 }
 const timer=setTimeout(clean,5600);let ended=false;
 function clean(){if(ended)return;ended=true;clearTimeout(timer);cancelAnimationFrame(raf);fx.remove();for(const m of [dots,puffs])if(m){m.parent?.remove(m);m.geometry.dispose();m.material.dispose();m.dispose?.()}dots=puffs=null;done(alive())}
})}
