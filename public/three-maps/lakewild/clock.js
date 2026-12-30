/* 雲湖的白天晚上（主委 12/26 04:01「分白天晚上」）。跟小鎮同一個時鐘：24 分鐘一天，大家看到的天色都一樣。
   時段編號跟主遊戲一樣：0 清晨、1 白天、2 黃昏、3 夜晚。天色本身是 cloudlake.js 畫的，這裡只告訴它現在幾點（window.LakeClock）。 */
(()=>{'use strict';
const Y=window.YunhuWild;if(!Y||!Y.parts)return;const {X,H,ST}=Y,{min,max,hypot}=Math,DAY=1440,sm=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
const now=()=>typeof Y.tod==='number'?Y.tod:(Date.now()/1000%DAY)/DAY;
/* 0 白天、1 黃昏或清晨、2 夜晚 */
const sky=p=>p<.30?0:p<.42?sm(.30,.42,p):p<.50?1:p<.58?1+sm(.50,.58,p):p<.86?2:p<.90?2-sm(.86,.90,p):p<.945?1:p<.985?1-sm(.945,.985,p):0;
const slotOf=p=>p<.32||p>=.97?1:p<.5?2:p<.86?3:0;
/* 故事裡寫明「夕陽」「傍晚」的地方，走近了就停在黃昏；第一次進來、跟小盞玩的第一段也是黃昏。
   那一步自己寫了 sky（0 白天、1 黃昏、2 夜晚）就照它：畫影子、踩影子、送小盞出門是白天，爺爺說完故事，天色才快轉到晚上（主委 12/27、12/28）。快轉的時候 lake.js 直接給 H.sky */
const EVE=/夕陽|（傍晚|PL\.shade\(|明天見/;let held=false,ht=0,slow=0;
function hold(){const m=ST.MAIN[ST.S.main];if(!m||m.zone!=='cloudlake')return false;/* 開場那一幕停在黃昏；認識小盞以後時間就會走，才會有晚上（主委 12/26「為什麼雲湖沒有晚上」） */if(ST.S.main<1)return true;if(ST.S.main<2&&(ST.busy||H.lock||H.brush)&&held)return true;if(m.eve===undefined)m.eve=m.sky!==undefined||EVE.test(String(m.run));if(!m.eve)return false;if(H.lock||H.cam||H.brush)return held||ST.busy;/* 小盞就在旁邊，天色也不要變 */if(m.sky!==undefined&&ST.busy){const k=ST.cast.byName('小盞');if(k&&k.G.visible&&hypot(k.x-X.x,k.z-X.z)<(held?20:14))return true}let g=H.goal||m.at;try{if(typeof g==='function')g=g()}catch{g=null}return !!g&&hypot(g[0]-X.x,g[1]-X.z)<(held?34:26)}
/* 停住的時候是哪個天色 */const heldSky=()=>{const m=ST.MAIN[ST.S.main],k=typeof m?.sky==='function'?m.sky():m?.sky;return k??1};
/* 在「陪小盞玩」這一晚，故事時段跟著主線存檔走。小任務會換目標、暫停主線，不能靠距離或 busy 判斷。 */
function lockedSky(){
 const m=ST.MAIN[ST.S.main];
 if(m?.zone!=='cloudlake'||!m.lockSky||H.film)return null;
 return typeof m.lockSky==='function'&&!m.lockSky()?null:heldSky()
}
const phaseSlot=v=>v<.5?1:v<1.5?2:3;
let slot=null,phase=1,mats=[],moth=null,last=-1;
window.LakeClock=()=>phase;
window.LakeClock.locked=lockedSky;
Y.slot=()=>slot??slotOf(now());Y.night=()=>max(0,phase-1);
Y.isOut=q=>!q.t||q.t.includes(String(Y.slot()));
const NAME=['清晨','白天','黃昏','夜晚'],SAY=['天快亮了，湖邊安安靜靜的。','天亮了。','太陽要下山了。','天黑了，晚上的蟲和魚出來了。'];
const tag=document.createElement('span');tag.id='ywTime';document.getElementById('zoneTitle')?.after(tag);tag.hidden=true;
/* 有幾種草是自己發亮的顏色，晚上會比旁邊亮很多，跟著暗下來 */
function gather(){mats=[];moth=null;const seen=new Set();X.scene.traverse(o=>{if(o.isMesh&&/^(坡岸花草|石間草與苔岸)$/.test(o.name)&&o.material.color&&!seen.has(o.material)){seen.add(o.material);mats.push([o.material,o.material.color.clone()])}if(o.name==='白蝴蝶'&&o.material.isShaderMaterial&&!/ywN/.test(o.material.fragmentShader)){const m=o.material;m.uniforms.ywN={value:0};m.fragmentShader='uniform float ywN;\n'+m.fragmentShader.replace(/\}\s*$/,'gl_FragColor.rgb*=mix(vec3(1.),vec3(.52,.62,.78),ywN);}');m.needsUpdate=true;moth=m}})}
function dim(){const n=Y.night();if(Math.abs(n-last)<.01)return;last=n;for(const [m,c] of mats)m.color.setRGB(c.r*(1-.50*n),c.g*(1-.40*n),c.b*(1-.26*n));if(moth)moth.uniforms.ywN.value=n}
function frame(dt,free){
 const locked=lockedSky(),p=now();
 if(locked!=null){
  // 解鎖後第一幀重新判定，不能沿用切換前的目標，也不延遲二十秒。
  held=true;ht=slow=0;
 }else if((ht-=dt)<=0){ht=.4;held=hold()}
 const fast=locked!=null||typeof H.sky==='number';
 const hs=locked??(fast?H.sky:held?heldSky():1),want=fast||held?hs:sky(p);
 if(fast)phase=want;
 else{
  // 一般黃昏段落結束，沿用原本的漸變。
  if(held)slow=20;else slow=max(0,slow-dt);
  phase+=Math.sign(want-phase)*min(Math.abs(want-phase),dt*(slow>0&&!held?.06:.35))
 }
 dim();
 const s=fast||held?phaseSlot(hs):slotOf(p);
 if(s!==slot){const old=slot;slot=s;tag.textContent=NAME[s];tag.hidden=false;if(old!==null&&free&&!Y.fishing?.()&&!held&&!fast)Y.toast(SAY[s],3200)}
}
Y.parts.unshift({enter(){
 const locked=lockedSky();
 held=locked!=null||hold();phase=locked??(held?heldSky():sky(now()));
 slot=null;last=-1;gather();dim();
 // 第一批魚和蟲在其他模組的 enter() 就會生成。
 if(locked!=null)frame(0,false)
},leave(){tag.hidden=true;slot=null},frame});
Y.clock={now,sky,slotOf,get phase(){return phase},get held(){return held},EVE};
})();
