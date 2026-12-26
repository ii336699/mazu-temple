/* 雲湖的白天晚上（主委 12/26 04:01「分白天晚上」）。跟小鎮同一個時鐘：24 分鐘一天，大家看到的天色都一樣。
   時段編號跟主遊戲一樣：0 清晨、1 白天、2 黃昏、3 夜晚。天色本身是 cloudlake.js 畫的，這裡只告訴它現在幾點（window.LakeClock）。 */
(()=>{'use strict';
const Y=window.YunhuWild;if(!Y||!Y.parts)return;const {X,H,ST}=Y,{min,max,hypot}=Math,DAY=1440,sm=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
const now=()=>typeof Y.tod==='number'?Y.tod:(Date.now()/1000%DAY)/DAY;
/* 0 白天、1 黃昏或清晨、2 夜晚 */
const sky=p=>p<.30?0:p<.42?sm(.30,.42,p):p<.50?1:p<.58?1+sm(.50,.58,p):p<.86?2:p<.90?2-sm(.86,.90,p):p<.945?1:p<.985?1-sm(.945,.985,p):0;
const slotOf=p=>p<.32||p>=.97?1:p<.5?2:p<.86?3:0;
/* 故事裡寫明「夕陽」「傍晚」、畫影子的地方，走近了就停在黃昏；第一次進來、跟小盞玩的第一段也是黃昏 */
const EVE=/夕陽|（傍晚|PL\.shade\(|明天見/;let held=false,ht=0,slow=0;
function hold(){const m=ST.MAIN[ST.S.main];if(!m||m.zone!=='cloudlake')return false;/* 開場那一幕停在黃昏；認識小盞以後時間就會走，才會有晚上（主委 12/26「為什麼雲湖沒有晚上」） */if(ST.S.main<1)return true;if(ST.S.main<2&&(ST.busy||H.lock||H.brush)&&held)return true;if(m.eve===undefined)m.eve=EVE.test(String(m.run));if(!m.eve)return false;if(H.lock||H.cam||H.brush)return held||ST.busy;let g=H.goal||m.at;try{if(typeof g==='function')g=g()}catch{g=null}return !!g&&hypot(g[0]-X.x,g[1]-X.z)<(held?34:26)}
let slot=null,phase=1,mats=[],moth=null,last=-1;
window.LakeClock=()=>phase;
Y.slot=()=>slot??slotOf(now());Y.night=()=>max(0,phase-1);
Y.isOut=q=>!q.t||q.t.includes(String(Y.slot()));
const NAME=['清晨','白天','黃昏','夜晚'],SAY=['天快亮了，湖邊安安靜靜的。','天亮了。','太陽要下山了。','天黑了，晚上的蟲和魚出來了。'];
const tag=document.createElement('span');tag.id='ywTime';document.getElementById('zoneTitle')?.after(tag);tag.hidden=true;
/* 有幾種草是自己發亮的顏色，晚上會比旁邊亮很多，跟著暗下來 */
function gather(){mats=[];moth=null;const seen=new Set();X.scene.traverse(o=>{if(o.isMesh&&/^(坡岸花草|石間草與苔岸)$/.test(o.name)&&o.material.color&&!seen.has(o.material)){seen.add(o.material);mats.push([o.material,o.material.color.clone()])}if(o.name==='白蝴蝶'&&o.material.isShaderMaterial&&!/ywN/.test(o.material.fragmentShader)){const m=o.material;m.uniforms.ywN={value:0};m.fragmentShader='uniform float ywN;\n'+m.fragmentShader.replace(/\}\s*$/,'gl_FragColor.rgb*=mix(vec3(1.),vec3(.52,.62,.78),ywN);}');m.needsUpdate=true;moth=m}})}
function dim(){const n=Y.night();if(Math.abs(n-last)<.01)return;last=n;for(const [m,c] of mats)m.color.setRGB(c.r*(1-.50*n),c.g*(1-.40*n),c.b*(1-.26*n));if(moth)moth.uniforms.ywN.value=n}
function frame(dt,free){ht-=dt;if(ht<0){ht=.4;held=hold()}const p=now(),want=held?1:sky(p);/* 停住的黃昏放開以後慢慢變，不要一下子天黑 */if(held)slow=20;else slow=max(0,slow-dt);phase+=Math.sign(want-phase)*min(Math.abs(want-phase),dt*(slow>0&&!held?.06:.35));dim();const s=held?2:slotOf(p);if(s!==slot){const old=slot;slot=s;tag.textContent=NAME[s];tag.hidden=false;if(old!==null&&free&&!Y.fishing?.()&&!held)Y.toast(SAY[s],3200)}}
Y.parts.unshift({enter(){held=hold();phase=held?1:sky(now());slot=null;last=-1;gather();dim()},leave(){tag.hidden=true;slot=null},frame});
Y.clock={now,sky,slotOf,get phase(){return phase},get held(){return held},EVE};
})();
