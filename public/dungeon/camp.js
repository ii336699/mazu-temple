/* 沙漠地下城：營地。永久變強、法器、獎品、圖鑑、入口 */
(function(){
'use strict';
const DG=window.DG, U=DG.U, V=DG.V, FX=DG.FX, g=DG.G, R=DG.RUN, SV=()=>DG.SV, UI=()=>DG.UI, snd=k=>DG.AU.play(k);
const campP=()=>({v:2,camp:1,seed:1,floor:0,row:0,hp:100,maxHp:0,hpAdd:0,coin:0,w:SV().wsel,wlv:0,up:[],mat:{cu:0},boons:[],relics:[],extra:{},flags:{},reroll:0,heat:0,kills:0,took:0,got:0,time:0,pend:[],loot:[]});
const TALK={ sand:['裡面的沙子會自己動，我量過了，一天三公分。','你有沒有看到我的尺？藍色的，上面有寫「小砂」。','我查了三年，都說金面王很兇。但是壁畫上的他，在哭欸。','你背包側邊的水壺要鎖緊，上次我的書整本泡湯。','同一種怪物哄睡夠多隻，牠會送你公仔。應該是在說謝謝。','船長把天后宮的香火帶到這裡，所以神明才會幫你。'], bronze:['法器要多敲，人要多吃。','上次有人拿我的鎚子去敲核桃。鎚子沒事，核桃沒了。','爐子這種東西，你對它好，它就對你好。','不要站著射，邊跑邊射。','你這把還可以。還可以的意思是，不錯。'], asa:['來來來，今天的水比昨天便宜，因為昨天那壺是我喝掉的。','我的駱駝叫小姐。不要叫牠駱駝，牠會生氣。','老闆，看一下嘛，看又不用錢。……坐下來看要。','地底下我也有去做生意，跟怪物收沙幣，很公道。'] };
DG.camp=()=>{ if(DG.W) DG.leaveRoom(); const s=SV(), P=campP(); DG.H=null; DG.campShoot=1; const L={camp:1,th:0,hx:9.2,hz:7.4,floor:0,seed:3,cor:[],obs:[],haz:[],waves:[],start:{x:0,z:4.6,ang:Math.PI}}; DG.frozen=0; DG.enter(L,P); const w=DG.W; w.cleared=1; const sc=V.campScene(); w.g.add(sc);
  w.fires=[[-3.1,1.4,-7.6],[3.1,1.4,-7.6]].map(p=>{ const f=V.fire('#ff9a3c'); f.position.set(...p); w.g.add(f); return f; }); { const f=V.fire('#ff9a3c',1.35); f.position.set(0,.4,1.2); w.g.add(f); w.fires.push(f); }
  for(const o of [{x:0,z:1.2,r:.75},{x:-6.6,z:-2.8,w:3.2,d:2.4},{x:-4.7,z:-1.9,r:.65},{x:6.7,z:-3.3,r:1.25},{x:4.9,z:-2.2,r:.5},{x:-5.9,z:2.9,w:2.4,d:1.3},{x:5.6,z:2.4,w:1.6,d:.9},{x:3.1,z:-5.4,r:.65},{x:-3.1,z:-7.6,r:.4},{x:3.1,z:-7.6,r:.4},{x:-7,z:-7.4,w:6.4,d:2},{x:7,z:-7.4,w:6.4,d:2}]) w.solid.push(o);
  DG.npc('sand',-3.7,-1.5,.6); DG.npc('bronze',5.4,-1.4,-.5); DG.npc('asa',-4.6,3.9,1.4); w.solid.push({x:-3.7,z:-1.5,r:.35},{x:5.4,z:-1.4,r:.35},{x:-4.6,z:3.9,r:.35});
  const m=DG.spawn('dummy',2.6,3.9,{now:1}); if(m.rig){} m.ang=0;
  const talk=(k,n)=>{ if(Math.random()<.6||!SV().seen['t'+k]){ SV().seen['t'+k]=1; UI().say(U.pick(TALK[k]),n); } };
  const U1=o=>DG.useAt(Object.assign({keep:1},o));
  U1({x:-3.4,z:-.9,r:1.5,label:'小砂：永久變強',ic:'book',sign:'book',c:'#8ff0d8',sx:-3.7,sz:-1.5,sy:2.15,fn:()=>{ talk('sand','小砂'); UI().talent(); }}); U1({x:5,z:-.8,r:1.5,label:'銅婆婆：換法器',ic:'anvil',sign:'anvil',c:'#ffb36a',sx:5.4,sz:-1.4,sy:2.15,fn:()=>{ talk('bronze','銅婆婆'); UI().weapons(); }}); U1({x:-4,z:4,r:1.4,label:'阿薩爺爺：能拿到什麼',ic:'chest',sign:'chest',c:'#ffe27a',sx:-4.6,sz:3.9,sy:2.15,fn:()=>{ talk('asa','阿薩爺爺'); UI().prizes(); }}); U1({x:5.2,z:3.2,r:1.5,label:'石碑：圖鑑',ic:'cards',sign:'cards',c:'#c8d8ff',sx:5.6,sz:2.4,sy:2.95,fn:()=>UI().codex()});
  DG.useAt({x:0,z:-6.5,r:1.6,keep:1,label:s.run?'繼續上一趟':'出發',ic:'swords',sign:'swords',c:'#ffd45a',sz:-8.8,sy:3.1,fn:()=>UI().depart()});
  DG.onEnter(L); UI().campHud&&UI().campHud(); if(!s.seen.camp){ s.seen.camp=1; DG.save(); setTimeout(()=>{ if(DG.on&&DG.W&&DG.W.L.camp) UI().intro(); },500); } };
DG.go2=()=>{ const s=SV(); if(s.run&&R.resume()) return; R.start({w:s.wsel}); };
})();
